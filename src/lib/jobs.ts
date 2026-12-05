import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { WEEK_REPLIES, countLine, countsAsReply } from "@/lib/filing";
import { displayDay, isDayKey, weekEndKey, weekStartKey } from "@/lib/format";
import { replyEnabled } from "@/lib/settings";

type CountPayload = { userId?: string; weekKey?: string };

export type JobOutcome = { skipped: boolean; message: string };

export function parsePayload(payload: string): CountPayload {
  try {
    const parsed = JSON.parse(payload) as CountPayload;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
      weekKey: typeof parsed.weekKey === "string" ? parsed.weekKey : undefined,
    };
  } catch {
    return {};
  }
}

export async function applyWeekReplies(payload: string, actorId: string | null): Promise<JobOutcome> {
  const parsed = parsePayload(payload);
  if (!parsed.userId || !parsed.weekKey || !isDayKey(parsed.weekKey)) {
    throw new Error("WEEK_REPLIES needs a learner and a calendar day inside the week.");
  }
  const weekKey = weekStartKey(parsed.weekKey);
  const person = await prisma.user.findUnique({ where: { id: parsed.userId } });
  if (!person) throw new Error("That person is no longer on this install.");

  const enabled = await replyEnabled();
  if (!enabled) {
    await writeAudit(
      actorId,
      "replies.file.skip",
      "User",
      person.id,
      `Skipped the week of ${weekKey} for ${person.email} because replyEnabled is off.`,
    );
    return {
      skipped: true,
      message: `Skipped the week of ${weekKey} for ${person.email} because replyEnabled is off. WEEK_REPLIES did not file a count and did not write a reply.`,
    };
  }

  const rows = await prisma.reply.findMany({
    where: { userId: person.id, dayKey: { gte: weekKey, lte: weekEndKey(weekKey) } },
    select: { body: true },
  });
  const days = rows.filter((row) => countsAsReply(row.body)).length;
  const line = countLine(days);
  const file = await prisma.weekFile.upsert({
    where: { userId_weekKey: { userId: person.id, weekKey } },
    create: { userId: person.id, weekKey, replyDays: days, line, filed: true, filedAt: new Date() },
    update: { replyDays: days, line, filed: true, filedAt: new Date() },
  });
  if (person.notifyOnCount) {
    await prisma.notification.create({
      data: {
        userId: person.id,
        title: "Week replies filed",
        body: `WEEK_REPLIES filed ${line} for the week of ${displayDay(weekKey)}.`,
      },
    });
  }
  await writeAudit(
    actorId,
    "replies.file",
    "WeekFile",
    file.id,
    `Filed "${line}" for ${person.email}, week of ${weekKey}. No reply text was written.`,
  );
  return {
    skipped: false,
    message: `Filed "${line}" for ${person.email}, week of ${displayDay(weekKey)}. WEEK_REPLIES did not write a reply.`,
  };
}

async function samePending(userId: string, weekKey: string) {
  const pending = await prisma.job.findMany({
    where: { type: WEEK_REPLIES, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parsePayload(job.payload);
    return parsed.userId === userId && parsed.weekKey === weekKey;
  });
}

export async function enqueueWeekReplies(
  createdById: string,
  payload: { userId: string; weekKey: string },
  runAt = new Date(),
) {
  if (!payload.userId || !isDayKey(payload.weekKey)) return null;
  const weekKey = weekStartKey(payload.weekKey);
  if (await samePending(payload.userId, weekKey)) return null;
  return prisma.job.create({
    data: {
      type: WEEK_REPLIES,
      payload: JSON.stringify({ userId: payload.userId, weekKey }),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0, skipped: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== WEEK_REPLIES) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const outcome = await applyWeekReplies(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: {
          status: outcome.skipped ? "skipped" : "completed",
          result: outcome.message.slice(0, 4000),
          lastError: "",
        },
      });
      if (outcome.skipped) summary.skipped += 1;
      else summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}

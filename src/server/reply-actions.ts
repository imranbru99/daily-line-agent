"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canDeleteReplies, canEditOwnReply, canWriteOwnReply } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { weekStartKey } from "@/lib/format";
import { enqueueWeekReplies, processDueJobs } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseReply } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/replies");
  revalidatePath("/week");
  revalidatePath("/archive");
  revalidatePath("/notifications");
  revalidatePath("/admin");
  revalidatePath("/admin/replies");
  revalidatePath("/admin/weeks");
  revalidatePath("/admin/jobs");
}

async function fileWeek(actorId: string, userId: string, dayKey: string) {
  await enqueueWeekReplies(actorId, { userId, weekKey: weekStartKey(dayKey) });
  await processDueJobs();
}

export async function saveReply(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteOwnReply(actor)) return { error: "Your role cannot type a reply on this desk." };

  const parsed = parseReply(formData);
  if (!parsed.ok) return { error: parsed.error };

  const prompt = await prisma.prompt.findUnique({ where: { dayKey: parsed.data.dayKey } });
  if (!prompt) return { error: "The office has not written a prompt for that day." };

  const id = String(formData.get("id") || "");
  const detail = parsed.data.body
    ? `${parsed.data.dayKey}: learner reply saved.`
    : `${parsed.data.dayKey}: blank reply saved. This day does not count.`;

  try {
    if (id) {
      const existing = await prisma.reply.findUnique({ where: { id } });
      if (!existing) return { error: "That reply is no longer on the line." };
      if (!canEditOwnReply(actor, existing.userId)) {
        return { error: "You can edit only your own reply. Daily Line will not write one for you." };
      }
      if (existing.dayKey !== parsed.data.dayKey) {
        return { error: "Keep the reply on its original day." };
      }
      await prisma.reply.update({
        where: { id },
        data: { body: parsed.data.body },
      });
      await writeAudit(actor.id, "reply.update", "Reply", id, detail);
      await fileWeek(actor.id, existing.userId, existing.dayKey);
      refresh();
      redirect(`/replies/${id}?saved=1`);
    }

    const created = await prisma.reply.create({
      data: { userId: actor.id, dayKey: parsed.data.dayKey, body: parsed.data.body },
    });
    await writeAudit(actor.id, "reply.create", "Reply", created.id, detail);
    await fileWeek(actor.id, actor.id, parsed.data.dayKey);
    refresh();
    redirect(`/replies/${created.id}?saved=1`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "That day already has your reply. Edit it instead of adding another." };
    }
    throw error;
  }
}

export async function deleteReply(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const surface = String(formData.get("surface") || "") === "admin" ? "admin" : "desk";
  const reply = await prisma.reply.findUnique({ where: { id } });
  if (!reply) redirect(surface === "admin" ? "/admin/replies" : "/replies");
  const own = canEditOwnReply(actor, reply.userId);
  const office = canDeleteReplies(actor);
  if (!own && !office) redirect("/forbidden");
  const back = surface === "admin" ? `/admin/replies/${id}` : `/replies/${id}`;
  if (formData.get("confirm") !== "on") redirect(`${back}?error=confirm`);
  await prisma.reply.delete({ where: { id } });
  await writeAudit(actor.id, "reply.delete", "Reply", id, `Removed the reply for ${reply.dayKey}. No replacement was written.`);
  await fileWeek(actor.id, reply.userId, reply.dayKey);
  refresh();
  redirect(surface === "admin" ? "/admin/replies?saved=1" : "/replies?saved=1");
}

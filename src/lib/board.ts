import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { todayKey, weekDays } from "@/lib/format";
import type { DayCell } from "@/lib/types";

export async function loadWeekBoard(userId: string, weekKey: string) {
  const days = weekDays(weekKey);
  const [prompts, replies, file] = await Promise.all([
    prisma.prompt.findMany({ where: { dayKey: { in: days } } }),
    prisma.reply.findMany({ where: { userId, dayKey: { in: days } } }),
    prisma.weekFile.findUnique({ where: { userId_weekKey: { userId, weekKey } } }),
  ]);
  const promptMap = new Map(prompts.map((prompt) => [prompt.dayKey, prompt]));
  const replyMap = new Map(replies.map((reply) => [reply.dayKey, reply]));
  const cells: DayCell[] = days.map((dayKey) => {
    const prompt = promptMap.get(dayKey);
    const reply = replyMap.get(dayKey);
    return {
      dayKey,
      prompt: prompt?.sentence ?? "",
      promptId: prompt?.id ?? "",
      replyId: reply?.id ?? "",
      body: reply ? reply.body : null,
      counts: reply ? countsAsReply(reply.body) : false,
    };
  });
  const counted = cells.filter((cell) => cell.counts).length;
  return { cells, file, counted };
}

export async function heroSentence() {
  const today = todayKey();
  const prompt = await prisma.prompt.findUnique({ where: { dayKey: today } });
  if (prompt) return prompt.sentence;
  const latest = await prisma.prompt.findFirst({ orderBy: { dayKey: "desc" } });
  return latest?.sentence || "What did you carry this morning?";
}

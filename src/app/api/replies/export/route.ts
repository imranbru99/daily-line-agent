import { NextResponse } from "next/server";
import { visibleReplies } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { weekStartKey } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const scope = new URL(request.url).searchParams.get("scope") || "own";
  const all = scope === "all";
  if (all) {
    if (!can(user, "export.lines")) return new NextResponse("Not allowed", { status: 403 });
  } else if (!can(user, "replies.read.own") && !can(user, "replies.read.all")) {
    return new NextResponse("Not allowed", { status: 403 });
  }

  const replies = await prisma.reply.findMany({
    where: all ? {} : visibleReplies(user),
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ dayKey: "asc" }],
  });
  const [prompts, files] = await Promise.all([
    prisma.prompt.findMany(),
    prisma.weekFile.findMany({ where: all ? {} : { userId: user.id } }),
  ]);
  const promptMap = new Map(prompts.map((prompt) => [prompt.dayKey, prompt.sentence]));
  const fileMap = new Map(files.map((file) => [`${file.userId}:${file.weekKey}`, file]));

  const csv = toCsv([
    ["person", "email", "day", "prompt", "reply", "counts", "week_start", "week_reply_days", "week_line"],
    ...replies.map((reply) => {
      const weekKey = weekStartKey(reply.dayKey);
      const file = fileMap.get(`${reply.userId}:${weekKey}`);
      return [
        reply.user.name,
        reply.user.email,
        reply.dayKey,
        promptMap.get(reply.dayKey) || "",
        reply.body.trim(),
        countsAsReply(reply.body) ? "yes" : "no",
        weekKey,
        file && file.filed ? file.replyDays : "",
        file && file.filed ? file.line : "",
      ];
    }),
  ]);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="daily-line-replies.csv"',
    },
  });
}

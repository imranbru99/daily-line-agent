import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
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
  const files = await prisma.weekFile.findMany({
    where: all ? {} : { userId: user.id },
    include: { user: true },
    orderBy: { weekKey: "desc" },
  });
  const csv = toCsv([
    ["person", "email", "week_start", "reply_days", "line", "filed_at"],
    ...files.map((file) => [
      file.user.name,
      file.user.email,
      file.weekKey,
      file.replyDays,
      file.line,
      file.filedAt.toISOString(),
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="daily-line-weeks.csv"',
    },
  });
}

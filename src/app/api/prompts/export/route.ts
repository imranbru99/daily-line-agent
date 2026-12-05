import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  if (!can(user, "export.lines") && !can(user, "prompts.read")) {
    return new NextResponse("Not allowed", { status: 403 });
  }
  const prompts = await prisma.prompt.findMany({
    include: { author: true },
    orderBy: { dayKey: "asc" },
  });
  const csv = toCsv([
    ["day", "sentence", "author", "email"],
    ...prompts.map((prompt) => [prompt.dayKey, prompt.sentence, prompt.author.name, prompt.author.email]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="daily-line-prompts.csv"',
    },
  });
}

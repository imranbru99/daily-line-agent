import Link from "next/link";
import { CountChip, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { todayKey, weekEndKey, weekStartKey } from "@/lib/format";
import { replyEnabled } from "@/lib/settings";
import { processJobs } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHomePage() {
  const user = await requireDesk();
  const weekKey = weekStartKey(todayKey());
  const [prompts, replies, files, pending, enabled] = await Promise.all([
    prisma.prompt.count(),
    prisma.reply.findMany({
      where: { dayKey: { gte: weekKey, lte: weekEndKey(weekKey) } },
      select: { body: true },
    }),
    prisma.weekFile.findMany({ include: { user: true }, orderBy: { weekKey: "desc" }, take: 6 }),
    prisma.job.count({ where: { status: "pending" } }),
    replyEnabled(),
  ]);
  const counted = replies.filter((row) => countsAsReply(row.body)).length;
  const blank = replies.length - counted;

  return (
    <>
      <PageIntro kicker="Office" title={`Hello, ${user.name}`} lede="Run WEEK_REPLIES from here. The job files a count and does not write a reply." />
      <div className="stats">
        <div className="stat">
          <b>{prompts}</b>Prompts
        </div>
        <div className="stat">
          <b>{counted}</b>Counted this week
        </div>
        <div className="stat">
          <b>{blank}</b>Blank this week
        </div>
        <div className="stat">
          <b>{enabled ? "On" : "Off"}</b>replyEnabled
        </div>
      </div>
      <p className="actions">
        <form action={processJobs}>
          <button className="btn" type="submit">
            Run due jobs
          </button>
        </form>
        <Link className="btn btn-ghost" href="/admin/jobs">
          {pending} waiting
        </Link>
        <CountChip count={counted} />
      </p>
      <h2>Recent filings</h2>
      <div className="stack">
        {files.map((file) => (
          <article className="sheet" key={file.id}>
            <strong>{file.line}</strong>
            <p className="muted">
              {file.user.name} · week of {file.weekKey}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

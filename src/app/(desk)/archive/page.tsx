import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay, todayKey, weekStartKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Archive" };

export default async function ArchivePage() {
  const user = await requireUser();
  const current = weekStartKey(todayKey());
  const files = await prisma.weekFile.findMany({
    where: { userId: user.id },
    orderBy: { weekKey: "desc" },
  });
  return (
    <>
      <PageIntro kicker="Archive" title="Filed weeks" lede="Each line is a WEEK_REPLIES result. The current week is included when it has been filed." />
      {files.length === 0 ? <p>No week has been filed yet.</p> : null}
      <div className="stack">
        {files.map((file) => (
          <article className="slip-card" key={file.id}>
            <h2>{file.line}</h2>
            <p>
              Week of {displayDay(file.weekKey)}
              {file.weekKey === current ? " · current week" : ""}
            </p>
            <p className="muted">{file.replyDays} counted after trimming.</p>
          </article>
        ))}
      </div>
      <p>
        <Link href="/week">Open this week’s board</Link>
      </p>
    </>
  );
}

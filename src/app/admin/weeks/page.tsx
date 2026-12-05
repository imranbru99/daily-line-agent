import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Weeks" };

export default async function WeeksPage() {
  await requirePermission("replies.read.all");
  const files = await prisma.weekFile.findMany({ include: { user: true }, orderBy: [{ weekKey: "desc" }, { user: { name: "asc" } }] });
  return (
    <>
      <PageIntro kicker="WEEK_REPLIES" title="Filed weeks" lede="Each card is a count of days whose reply was non-empty after trimming." />
      <div className="stack">
        {files.map((file) => (
          <article className="slip-card" key={file.id}>
            <h2>{file.line}</h2>
            <p>
              {file.user.name} · week of {displayDay(file.weekKey)}
            </p>
            <p className="muted">{file.replyDays} days counted.</p>
          </article>
        ))}
      </div>
    </>
  );
}

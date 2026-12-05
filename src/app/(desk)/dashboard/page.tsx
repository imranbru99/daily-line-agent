import Link from "next/link";
import { CountChip, DayBoard, Flash, PageIntro } from "@/components/bits";
import { ReplyForm } from "@/components/forms";
import { loadWeekBoard } from "@/lib/board";
import { prisma } from "@/lib/db";
import { one, todayKey, weekStartKey } from "@/lib/format";
import { replyEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const today = todayKey();
  const weekKey = weekStartKey(today);
  const [board, enabled, prompt] = await Promise.all([
    loadWeekBoard(user.id, weekKey),
    replyEnabled(),
    prisma.prompt.findUnique({ where: { dayKey: today } }),
  ]);
  const todayCell = board.cells.find((cell) => cell.dayKey === today);

  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro
        kicker="Desk"
        title={prompt?.sentence || "No prompt for today yet"}
        lede={
          board.file
            ? `WEEK_REPLIES filed “${board.file.line}.”`
            : "This week has not been filed yet."
        }
      />
      <div className="stats">
        <div className="stat">
          <b>{board.counted}</b>
          Days with a reply
        </div>
        <div className="stat">
          <b>{board.file ? board.file.replyDays : "—"}</b>
          Filed count
        </div>
        <div className="stat">
          <b>{enabled ? "On" : "Off"}</b>
          replyEnabled
        </div>
        <div className="stat">
          <CountChip count={board.counted} />
        </div>
      </div>
      {prompt && todayCell ? (
        <section className="sheet" style={{ marginBottom: "1rem" }}>
          <h2>Today</h2>
          {todayCell.replyId ? (
            <p>
              Your reply is saved. <Link href={`/replies/${todayCell.replyId}`}>Open it</Link>
            </p>
          ) : (
            <ReplyForm dayKey={today} />
          )}
        </section>
      ) : (
        <p>The office has not written today’s sentence. Daily Line will not invent a reply while you wait.</p>
      )}
      <DayBoard cells={board.cells} replyHref />
    </>
  );
}

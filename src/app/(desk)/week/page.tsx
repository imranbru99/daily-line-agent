import { DayBoard, PageIntro } from "@/components/bits";
import { loadWeekBoard } from "@/lib/board";
import { displayDay, todayKey, weekStartKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "This week" };

export default async function WeekPage() {
  const user = await requireUser();
  const weekKey = weekStartKey(todayKey());
  const board = await loadWeekBoard(user.id, weekKey);
  return (
    <>
      <PageIntro
        kicker="This week"
        title={board.file ? board.file.line : `${board.counted} days with a reply so far`}
        lede={`Monday ${displayDay(weekKey)}. A blank reply is on the board and off the count.`}
      />
      <DayBoard cells={board.cells} replyHref />
    </>
  );
}

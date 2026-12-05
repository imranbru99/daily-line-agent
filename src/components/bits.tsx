import Link from "next/link";
import { countsAsReply } from "@/lib/filing";
import { displayDay, weekdayName } from "@/lib/format";
import type { DayCell } from "@/lib/types";

export function Logo() {
  return (
    <Link href="/" className="brand-lock">
      <span className="mark" aria-hidden="true">
        Dl
      </span>
      Daily Line
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  saved,
  error,
  processed,
  completed,
  skipped,
  failed,
}: {
  saved?: string;
  error?: string;
  processed?: string;
  completed?: string;
  skipped?: string;
  failed?: string;
}) {
  if (error === "confirm") return <p className="note-bad" role="alert">Tick the confirm box before removing a row.</p>;
  if (error === "self") return <p className="note-bad" role="alert">You cannot delete the account you are signed in with.</p>;
  if (error === "last-admin") return <p className="note-bad" role="alert">Keep at least one admin account.</p>;
  if (error === "author") {
    return <p className="note-bad" role="alert">This person still authored prompts. Reassign those days before deleting the account.</p>;
  }
  if (error === "description") return <p className="note-bad" role="alert">Write a longer role description.</p>;
  if (error === "admin-lock") {
    return <p className="note-bad" role="alert">The admin role keeps delete-account and edit-role permissions.</p>;
  }
  if (error === "staff-lock") {
    return (
      <p className="note-bad" role="alert">
        Staff cannot edit roles and cannot delete users. Those permissions stay off the staff role.
      </p>
    );
  }
  if (error === "email") return <p className="note-bad" role="alert">Enter a valid support email.</p>;
  if (error === "person") return <p className="note-bad" role="alert">Choose an active person.</p>;
  if (error === "week") return <p className="note-bad" role="alert">Choose a real day inside the week you want filed.</p>;
  if (error === "fields") return <p className="note-bad" role="alert">Check the required fields.</p>;
  if (error === "replies") {
    return <p className="note-bad" role="alert">Learners already replied on this day. Keep the prompt so their words stay attached to a sentence.</p>;
  }
  if (saved === "queued") return <p className="note-ok" role="status">That WEEK_REPLIES job is already waiting.</p>;
  if (saved && processed) {
    return (
      <p className="note-ok" role="status">
        Processed {processed}. Completed {completed || "0"}. Skipped {skipped || "0"}. Failed {failed || "0"}.
      </p>
    );
  }
  if (saved) return <p className="note-ok" role="status">Saved.</p>;
  return null;
}

export function CountChip({ count }: { count: number }) {
  const unit = count === 1 ? "day" : "days";
  return (
    <span className="count-chip">
      <b>{count}</b>
      <span>{unit}</span>
    </span>
  );
}

export function ReplyBadge({ body }: { body: string }) {
  const counts = countsAsReply(body);
  return <span className={counts ? "place-tag" : "blank-tag"}>{counts ? "Counts" : "Blank"}</span>;
}

export function DayBoard({ cells, replyHref }: { cells: DayCell[]; replyHref?: boolean }) {
  return (
    <div className="day-board">
      {cells.map((cell) => {
        const label = cell.body == null ? "No reply yet" : cell.counts ? cell.body : "Blank reply";
        return (
          <article key={cell.dayKey} className={cell.counts ? "day-card" : "day-card empty"}>
            <p className="kicker">{weekdayName(cell.dayKey)}</p>
            <p className="day-prompt">{cell.prompt || "No prompt yet"}</p>
            <p>{label}</p>
            {replyHref && cell.replyId ? (
              <Link href={`/replies/${cell.replyId}`}>{displayDay(cell.dayKey)}</Link>
            ) : (
              <p className="muted">{displayDay(cell.dayKey)}</p>
            )}
          </article>
        );
      })}
    </div>
  );
}

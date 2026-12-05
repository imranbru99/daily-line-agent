import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp, one } from "@/lib/format";
import { markAllRead, markNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <Flash saved={one(query.saved)} />
      <PageIntro kicker="Notices" title="In-app notes" lede="WEEK_REPLIES leaves a notice here when you ask for one. No email is sent." />
      <form action={markAllRead}>
        <button className="btn" type="submit">
          Mark all read
        </button>
      </form>
      <div className="stack" style={{ marginTop: "1rem" }}>
        {notes.length === 0 ? <p>No notices yet.</p> : null}
        {notes.map((note) => (
          <article className="sheet" key={note.id}>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            <p className="muted">
              {formatStamp(note.createdAt)} · {note.read ? "Read" : "Unread"}
            </p>
            {note.read ? null : (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={note.id} />
                <button className="btn btn-ghost" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const notes = await prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <>
      <PageIntro kicker="Notices" title="All in-app notices" />
      <div className="stack">
        {notes.map((note) => (
          <article className="sheet" key={note.id}>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            <p className="muted">
              {note.user.name} · {formatStamp(note.createdAt)} · {note.read ? "Read" : "Unread"}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

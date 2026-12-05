import { notFound, redirect } from "next/navigation";
import { Flash, PageIntro, ReplyBadge } from "@/components/bits";
import { ReplyForm } from "@/components/forms";
import { canDeleteReplies, canEditOwnReply, canViewReply } from "@/lib/access";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { displayDay, one } from "@/lib/format";
import { deleteReply } from "@/server/reply-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Reply" };

export default async function ReplyDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const reply = await prisma.reply.findUnique({ where: { id }, include: { user: true } });
  if (!reply) notFound();
  if (!canViewReply(user, reply.userId)) redirect("/forbidden");
  const prompt = await prisma.prompt.findUnique({ where: { dayKey: reply.dayKey } });
  const own = canEditOwnReply(user, reply.userId);

  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro
        kicker={displayDay(reply.dayKey)}
        title={prompt?.sentence || "Prompt missing"}
        lede={countsAsReply(reply.body) ? reply.body : "Blank reply. This day does not count."}
      />
      <p>
        <ReplyBadge body={reply.body} /> {reply.user.name}
      </p>
      {own ? (
        <>
          <h2>Edit your reply</h2>
          <ReplyForm id={reply.id} dayKey={reply.dayKey} body={reply.body} />
        </>
      ) : (
        <p>This reply belongs to {reply.user.name}. Daily Line will not rewrite it.</p>
      )}
      {own || canDeleteReplies(user) ? (
        <form action={deleteReply}>
          <input type="hidden" name="id" value={reply.id} />
          <input type="hidden" name="surface" value="desk" />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Remove this reply without writing another
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete reply
          </button>
        </form>
      ) : null}
    </>
  );
}

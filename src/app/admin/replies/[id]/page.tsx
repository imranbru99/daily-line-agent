import { notFound, redirect } from "next/navigation";
import { Flash, PageIntro, ReplyBadge } from "@/components/bits";
import { canDeleteReplies, canViewReply } from "@/lib/access";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { displayDay, one } from "@/lib/format";
import { deleteReply } from "@/server/reply-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Reply" };

export default async function AdminReplyDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("replies.read.all");
  const { id } = await params;
  const query = await searchParams;
  const reply = await prisma.reply.findUnique({ where: { id }, include: { user: true } });
  if (!reply) notFound();
  if (!canViewReply(actor, reply.userId)) redirect("/forbidden");
  const prompt = await prisma.prompt.findUnique({ where: { dayKey: reply.dayKey } });
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro
        kicker={displayDay(reply.dayKey)}
        title={prompt?.sentence || "Prompt missing"}
        lede={`${reply.user.name}: ${countsAsReply(reply.body) ? reply.body : "Blank reply. This day does not count."}`}
      />
      <ReplyBadge body={reply.body} />
      <p>There is no office form that writes a replacement reply.</p>
      {canDeleteReplies(actor) ? (
        <form action={deleteReply}>
          <input type="hidden" name="id" value={reply.id} />
          <input type="hidden" name="surface" value="admin" />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Remove this reply
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete reply
          </button>
        </form>
      ) : null}
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro, ReplyBadge } from "@/components/bits";
import { PromptForm, ReplyForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { displayDay, one, todayKey } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deletePrompt } from "@/server/prompt-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Prompt" };

export default async function PromptDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const prompt = await prisma.prompt.findUnique({ where: { id }, include: { author: true } });
  if (!prompt) notFound();
  const reply = await prisma.reply.findUnique({
    where: { userId_dayKey: { userId: user.id, dayKey: prompt.dayKey } },
  });
  const canWrite = can(user, "prompts.write");
  const canReply = can(user, "replies.write.own") && prompt.dayKey <= todayKey();

  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker={displayDay(prompt.dayKey)} title={prompt.sentence} lede={`Written by ${prompt.author.name}.`} />
      <section className="sentence-stage" style={{ minHeight: "24vh", borderRadius: "1.2rem", marginBottom: "1rem" }}>
        <p className="white-sentence" style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}>
          {prompt.sentence}
        </p>
      </section>
      {reply ? (
        <p>
          Your reply: {countsAsReply(reply.body) ? reply.body : "Blank. This day does not count."}{" "}
          <ReplyBadge body={reply.body} /> <Link href={`/replies/${reply.id}`}>Open</Link>
        </p>
      ) : (
        <p>You have not typed a reply for this day.</p>
      )}
      {canReply ? <ReplyForm id={reply?.id} dayKey={prompt.dayKey} body={reply?.body} /> : null}
      {canWrite ? (
        <>
          <h2>Edit the prompt</h2>
          <PromptForm id={prompt.id} dayKey={prompt.dayKey} sentence={prompt.sentence} surface="desk" />
          <form action={deletePrompt}>
            <input type="hidden" name="id" value={prompt.id} />
            <input type="hidden" name="surface" value="desk" />
            <label className="check">
              <input type="checkbox" name="confirm" />
              Remove this prompt
            </label>
            <button className="btn btn-ghost" type="submit">
              Delete prompt
            </button>
          </form>
        </>
      ) : null}
    </>
  );
}

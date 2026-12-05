import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { PromptForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { displayDay, one } from "@/lib/format";
import { deletePrompt } from "@/server/prompt-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Prompt" };

export default async function AdminPromptDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("prompts.write");
  const { id } = await params;
  const query = await searchParams;
  const prompt = await prisma.prompt.findUnique({ where: { id }, include: { author: true } });
  if (!prompt) notFound();
  const replies = await prisma.reply.findMany({ where: { dayKey: prompt.dayKey }, include: { user: true } });
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker={displayDay(prompt.dayKey)} title={prompt.sentence} lede={`Author ${prompt.author.name}.`} />
      <h2>Replies on this day</h2>
      {replies.length === 0 ? <p>No learner has typed a reply. The office will not write one.</p> : null}
      <ul>
        {replies.map((reply) => (
          <li key={reply.id}>
            {reply.user.name}: {countsAsReply(reply.body) ? reply.body : "Blank"}
          </li>
        ))}
      </ul>
      <PromptForm id={prompt.id} dayKey={prompt.dayKey} sentence={prompt.sentence} surface="admin" />
      <form action={deletePrompt}>
        <input type="hidden" name="id" value={prompt.id} />
        <input type="hidden" name="surface" value="admin" />
        <label className="check">
          <input type="checkbox" name="confirm" />
          Remove this prompt
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete prompt
        </button>
      </form>
    </>
  );
}

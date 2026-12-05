import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { ReplyForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { displayDay, todayKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function TodayPage() {
  const user = await requireUser();
  const today = todayKey();
  const [prompt, reply] = await Promise.all([
    prisma.prompt.findUnique({ where: { dayKey: today }, include: { author: true } }),
    prisma.reply.findUnique({ where: { userId_dayKey: { userId: user.id, dayKey: today } } }),
  ]);

  return (
    <>
      <PageIntro
        kicker={displayDay(today)}
        title={prompt?.sentence || "No prompt for today"}
        lede="Type your own reply. A blank line does not count."
      />
      {prompt ? (
        <section className="sentence-stage" style={{ minHeight: "28vh", borderRadius: "1.2rem", marginBottom: "1rem" }}>
          <p className="white-sentence" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)" }}>
            {prompt.sentence}
          </p>
        </section>
      ) : (
        <p>The office has not written a sentence for this date. Check the prompt list, or wait. Nothing will be filled in for you.</p>
      )}
      {prompt ? <ReplyForm id={reply?.id} dayKey={today} body={reply?.body} /> : null}
      {prompt ? (
        <p className="muted">
          Written by {prompt.author.name}. <Link href={`/prompts/${prompt.id}`}>Open the prompt</Link>
        </p>
      ) : null}
    </>
  );
}

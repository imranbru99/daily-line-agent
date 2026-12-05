import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { heroSentence } from "@/lib/board";

export const metadata: Metadata = {
  title: "One white sentence",
  description:
    "Daily Line opens on a deep blue page and one white prompt sentence. The learner types the reply. WEEK_REPLIES counts only days whose reply is non-empty after trimming.",
};

export default async function HomePage() {
  const [sentence, posts, quotes, plans] = await Promise.all([
    heroSentence(),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Daily Line",
    description:
      "A deep blue page with one white prompt sentence. Learners type their own replies. WEEK_REPLIES files the count.",
    url: process.env.APP_URL || "http://localhost:3000",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="sentence-stage" aria-label="Today's prompt">
        <h1 className="white-sentence">{sentence}</h1>
      </section>
      <div className="wrap page-pad">
        <div className="grid-2">
          <div className="prose">
            <p className="kicker">Harbor line</p>
            <h2>The sentence is the prompt. The reply is yours.</h2>
            <p>
              An admin, or a staff member, writes one prompt sentence for a date. You type the reply. Daily Line does
              not draft it, polish it, or drop a sample into the box. A day counts only when the reply is non-empty
              after trimming. WEEK_REPLIES files how many days in the current week have a reply.
            </p>
            <p className="actions">
              <Link className="btn" href="/login">
                Sign in
              </Link>
              <Link className="btn btn-ghost" href="/how-it-works">
                How a day is filed
              </Link>
            </p>
          </div>
          <div className="stack">
            {quotes.map((quote) => (
              <blockquote className="sheet" key={quote.id}>
                <p className="quote">{quote.quote}</p>
                <p className="muted">
                  {quote.name}, {quote.role}
                </p>
              </blockquote>
            ))}
          </div>
        </div>
        <h2 style={{ marginTop: "2rem" }}>From the journal</h2>
        <div className="grid-3">
          {posts.map((post) => (
            <article className="sheet" key={post.id}>
              <h3>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h3>
              <p>{post.excerpt}</p>
            </article>
          ))}
        </div>
        <h2 style={{ marginTop: "2rem" }}>Plans on the desk</h2>
        <div className="grid-3">
          {plans.map((plan) => (
            <article className="sheet" key={plan.id}>
              <h3>{plan.name}</h3>
              <p>
                {plan.price} {plan.period}
              </p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}

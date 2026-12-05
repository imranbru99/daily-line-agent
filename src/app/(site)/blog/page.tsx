import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from the Harbor line on prompts, blank replies, and WEEK_REPLIES.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div className="wrap page-pad">
      <PageIntro kicker="Journal" title="Notes from the line" lede="Three essays on the sentence, the count, and the blank day." />
      <div className="stack">
        {posts.map((post) => (
          <article className="sheet" key={post.id}>
            <p className="kicker">{formatStamp(post.publishedAt)}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
            <p className="muted">{post.authorName}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

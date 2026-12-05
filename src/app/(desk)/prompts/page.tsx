import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Prompts" };

export default async function PromptsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const prompts = await prisma.prompt.findMany({
    include: { author: true },
    orderBy: { dayKey: "desc" },
  });
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker="Prompts" title="One sentence for each date" lede="The office writes these. You write the reply." />
      {can(user, "prompts.write") ? (
        <p>
          <Link className="btn" href="/prompts/new">
            Add a prompt
          </Link>
        </p>
      ) : null}
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Day</th>
              <th>Sentence</th>
              <th>Author</th>
            </tr>
          </thead>
          <tbody>
            {prompts.map((prompt) => (
              <tr key={prompt.id}>
                <td>
                  <Link href={`/prompts/${prompt.id}`}>{displayDay(prompt.dayKey)}</Link>
                </td>
                <td>{prompt.sentence}</td>
                <td>{prompt.author.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

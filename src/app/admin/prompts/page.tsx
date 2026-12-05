import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Prompts" };

export default async function AdminPromptsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("prompts.read");
  const query = await searchParams;
  const prompts = await prisma.prompt.findMany({ include: { author: true }, orderBy: { dayKey: "desc" } });
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker="Prompts" title="Sentences on the line" lede="Staff may add a prompt. Adding one does not write a reply." />
      <p>
        <Link className="btn" href="/admin/prompts/new">
          New prompt
        </Link>
      </p>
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
                  <Link href={`/admin/prompts/${prompt.id}`}>{displayDay(prompt.dayKey)}</Link>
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

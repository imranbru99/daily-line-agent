import Link from "next/link";
import { Flash, PageIntro, ReplyBadge } from "@/components/bits";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { displayDay, one } from "@/lib/format";
import { visibleReplies } from "@/lib/access";
import { requireUser } from "@/server/session";

export const metadata = { title: "Replies" };

export default async function RepliesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const counted = one(query.counted);
  const rows = await prisma.reply.findMany({
    where: visibleReplies(user),
    include: { user: true },
    orderBy: { dayKey: "desc" },
  });
  const prompts = await prisma.prompt.findMany();
  const promptMap = new Map(prompts.map((prompt) => [prompt.dayKey, prompt.sentence]));
  const visible = rows.filter((row) => {
    if (counted === "yes") return countsAsReply(row.body);
    if (counted === "no") return !countsAsReply(row.body);
    return true;
  });

  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker="Replies" title="What was typed" lede="Blank rows stay on the list and stay out of the count." />
      <form className="filters" method="get">
        <label>
          Counted
          <select name="counted" defaultValue={counted || "all"}>
            <option value="all">All</option>
            <option value="yes">Counts</option>
            <option value="no">Blank</option>
          </select>
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
      </form>
      {visible.length === 0 ? <p className="muted">No replies on this list yet.</p> : null}
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Day</th>
              <th>Prompt</th>
              <th>Reply</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/replies/${row.id}`}>{displayDay(row.dayKey)}</Link>
                </td>
                <td>{promptMap.get(row.dayKey) || "Prompt removed"}</td>
                <td>{countsAsReply(row.body) ? row.body : "Blank"}</td>
                <td>
                  <ReplyBadge body={row.body} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

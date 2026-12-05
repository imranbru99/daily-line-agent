import Link from "next/link";
import { Flash, PageIntro, ReplyBadge } from "@/components/bits";
import { prisma } from "@/lib/db";
import { countsAsReply } from "@/lib/filing";
import { displayDay, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Replies" };

export default async function AdminRepliesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("replies.read.all");
  const query = await searchParams;
  const counted = one(query.counted);
  const rows = await prisma.reply.findMany({ include: { user: true }, orderBy: { dayKey: "desc" } });
  const prompts = await prisma.prompt.findMany();
  const promptMap = new Map(prompts.map((prompt) => [prompt.dayKey, prompt.sentence]));
  const visible = rows.filter((row) => {
    if (counted === "yes") return countsAsReply(row.body);
    if (counted === "no") return !countsAsReply(row.body);
    return true;
  });
  return (
    <>
      <Flash saved={one(query.saved)} />
      <PageIntro kicker="Replies" title="Every learner reply" lede="The office can read them. It does not compose them." />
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
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Day</th>
              <th>Learner</th>
              <th>Prompt</th>
              <th>Reply</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/replies/${row.id}`}>{displayDay(row.dayKey)}</Link>
                </td>
                <td>{row.user.name}</td>
                <td>{promptMap.get(row.dayKey) || ""}</td>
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

import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp, one, todayKey } from "@/lib/format";
import { enqueueCountJob, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <Flash
        saved={one(query.saved)}
        error={one(query.error)}
        processed={one(query.processed)}
        completed={one(query.completed)}
        skipped={one(query.skipped)}
        failed={one(query.failed)}
      />
      <PageIntro kicker="WEEK_REPLIES" title="Job queue" lede="The button runs the same handler as npm run jobs. A filing does not write a reply." />
      <form action={processJobs}>
        <button className="btn" type="submit">
          Run due jobs
        </button>
      </form>
      <h2>Enqueue a week</h2>
      <form className="fields" action={enqueueCountJob}>
        <label>
          Person
          <select name="userId" required>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Any day in the week
          <input name="weekKey" type="date" defaultValue={todayKey()} required />
        </label>
        <button className="btn" type="submit">
          Queue WEEK_REPLIES
        </button>
      </form>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatStamp(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.name || "System"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

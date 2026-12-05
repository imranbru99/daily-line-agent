import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <Flash saved={one(query.saved)} />
      <PageIntro kicker={job.status} title={job.type} lede={job.result || job.lastError || "Waiting to run."} />
      <p>Queued {formatStamp(job.createdAt)} by {job.createdBy?.name || "the seed"}.</p>
      <p>Attempts: {job.attempts}</p>
      <pre className="sheet">{job.payload}</pre>
    </>
  );
}

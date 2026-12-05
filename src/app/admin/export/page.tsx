import { PageIntro } from "@/components/bits";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Export" };

export default async function AdminExportPage() {
  await requirePermission("export.lines");
  return (
    <>
      <PageIntro kicker="CSV" title="Office downloads" lede="Counts use the trimmed reply. Blank days are marked no." />
      <div className="stack">
        <a className="btn" href="/api/replies/export?scope=all">
          Every reply
        </a>
        <a className="btn" href="/api/prompts/export">
          Every prompt
        </a>
        <a className="btn" href="/api/weeks/export?scope=all">
          Filed weeks
        </a>
      </div>
    </>
  );
}

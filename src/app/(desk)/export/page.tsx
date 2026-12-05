import { PageIntro } from "@/components/bits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const office = can(user, "export.lines");
  return (
    <>
      <PageIntro kicker="CSV" title="Download the line" lede="Files open in a spreadsheet. Blank replies are marked no." />
      <div className="stack">
        <p>
          <a className="btn" href="/api/replies/export">
            My replies
          </a>
        </p>
        {office ? (
          <>
            <p>
              <a className="btn" href="/api/replies/export?scope=all">
                Every reply
              </a>
            </p>
            <p>
              <a className="btn" href="/api/prompts/export">
                Every prompt
              </a>
            </p>
            <p>
              <a className="btn" href="/api/weeks/export">
                Filed weeks
              </a>
            </p>
          </>
        ) : null}
      </div>
    </>
  );
}

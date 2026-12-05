import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro
        kicker="Install"
        title="Harbor settings"
        lede="replyEnabled decides whether WEEK_REPLIES files or skips. It does not write replies either way."
      />
      <form className="fields" action={saveSettings}>
        <label>
          Company name
          <input name="companyName" defaultValue={map.get("companyName") || "Daily Line"} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") || "desk@dailyline.test"} />
        </label>
        <label>
          Desk name
          <input name="deskName" defaultValue={map.get("deskName") || "Harbor line"} />
        </label>
        <label className="check">
          <input type="checkbox" name="replyEnabled" defaultChecked={map.get("replyEnabled") !== "false"} />
          replyEnabled
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </>
  );
}

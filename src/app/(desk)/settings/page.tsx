import { Flash, PageIntro } from "@/components/bits";
import { one } from "@/lib/format";
import { savePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  return (
    <>
      <Flash saved={one(query.saved)} />
      <PageIntro
        kicker="Preferences"
        title="Notices"
        lede="replyEnabled is an office flag. This page only chooses whether you see an in-app notice when a week is filed."
      />
      <form className="fields" action={savePreferences}>
        <label className="check">
          <input type="checkbox" name="notifyOnCount" defaultChecked={user.notifyOnCount} />
          Tell me in the app when WEEK_REPLIES files my week
        </label>
        <button className="btn" type="submit">
          Save preferences
        </button>
      </form>
    </>
  );
}

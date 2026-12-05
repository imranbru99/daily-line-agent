import { PageIntro } from "@/components/bits";
import { replyEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Guide" };

export default async function GuidePage() {
  const user = await requireUser();
  const [enabled, brand] = await Promise.all([replyEnabled(), publicBrand()]);
  return (
    <>
      <PageIntro kicker={brand.deskName} title="How to use your desk" lede={`Signed in as ${user.name}.`} />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Open Today when the white sentence is up. Type your reply in the box under it. Save. If you leave the box
          empty, the day is stored as blank and WEEK_REPLIES will not count it. Spaces are trimmed before the count.
        </p>
        <p>
          replyEnabled is {enabled ? "on" : "off"}. When it is on, saving a reply files the current week. When it is
          off, the reply is still saved and the job records a skip. The job never writes reply text.
        </p>
        <p>
          Staff may add a prompt from New prompt. Staff cannot edit roles and cannot delete users. Those buttons are
          missing for them, and the server actions refuse the request if it is sent anyway.
        </p>
      </div>
    </>
  );
}

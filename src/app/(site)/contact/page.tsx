import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { one } from "@/lib/format";
import { getSessionUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Harbor line desk. Messages stay in the office. No email is sent.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const user = await getSessionUser();
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Desk"
        title="Write to Harbor line"
        lede="The message is stored for the office. Daily Line does not send email."
      />
      {one(query.saved) ? <p className="note-ok">The desk has the message.</p> : null}
      <ContactForm name={user?.name || ""} email={user?.email || ""} />
      <p className="muted" style={{ marginTop: "1.5rem" }}>
        Software contact: Imran Ahmed, me@imrandev.bd. GitHub: https://github.com/imranbru99
      </p>
    </div>
  );
}

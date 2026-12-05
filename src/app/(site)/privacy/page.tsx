import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Daily Line stores: accounts, prompts, replies, week files, and an httpOnly session cookie.",
};

export default function PrivacyPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro kicker="Privacy" title="What stays on this install" lede="The database is a SQLite file on the desk that runs the app." />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Accounts store a name, email, optional phone and address, a bcrypt password hash, and a role. Prompts store
          the sentence and the date. Replies store the learner’s text, including a blank string when they leave the
          day empty. Week files store the count and the line WEEK_REPLIES wrote.
        </p>
        <p>
          The session is an HS256 JSON Web Token in an httpOnly cookie named dailyline_session. It is not readable
          from page scripts. Contact messages stay in the office list. Nothing on this install sends mail, charges a
          card, or uploads a file.
        </p>
        <p>
          You can download your replies as CSV from the desk. An admin with export permission can download the full
          line. Deleting an account removes that person’s replies and week files. Prompts they authored must be moved
          first, because a prompt is shared by the date.
        </p>
      </div>
    </div>
  );
}

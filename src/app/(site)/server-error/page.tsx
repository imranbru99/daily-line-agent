import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Server trouble",
  description: "What to do when the Daily Line desk cannot finish a request.",
};

export default function ServerErrorPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Desk"
        title="The desk could not finish that"
        lede="This page explains a server-side failure. Replies already saved stay in the SQLite file."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Refresh the page you came from. If a reply was in the middle of saving, open Today and see whether the day
          already has your words before you type them again. One learner keeps one reply per day.
        </p>
        <p>
          WEEK_REPLIES either files a week line or records a skip when replyEnabled is off. A failed job stays on the
          office queue with the error. An admin or a staff member can run due jobs again. The job still will not
          write a reply.
        </p>
        <p>
          <Link className="btn" href="/">
            Back to the sentence
          </Link>
        </p>
      </div>
    </div>
  );
}

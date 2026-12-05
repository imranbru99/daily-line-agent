import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Daily Line desk. The week count is a count of replies, not a grade.",
};

export default function TermsPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro kicker="Terms" title="Use the line as a desk, not a gradebook" />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Daily Line lets an office publish one prompt sentence per date and lets a learner type a reply. The filed
          number is how many days in that week have a reply that is non-empty after trimming. It is not a score, a
          rank, or a record of effort beyond the words that were saved.
        </p>
        <p>
          You are responsible for the reply you type. Do not put another person’s private story in the box. Staff may
          add prompts. Staff may not edit roles or delete users. Admins keep those two actions.
        </p>
        <p>
          Plans listed on the site are descriptions. This install does not take payment. If the service is withdrawn,
          the SQLite file remains the copy of record on the machine that hosted it.
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "How it works",
  description: "How a Daily Line prompt, a learner reply, and a WEEK_REPLIES filing fit on one week.",
};

export default function HowPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Desk"
        title="One date, one prompt, one reply"
        lede="The week runs Monday through Sunday. The job counts days, not words."
      />
      <div className="grid-3">
        <article className="sheet">
          <h2>1. The office writes</h2>
          <p>
            An admin or a staff member saves one sentence for a date. “What did you carry this morning?” is the kind
            of line the box is for. Saving a prompt does not create a reply.
          </p>
        </article>
        <article className="sheet">
          <h2>2. The learner types</h2>
          <p>
            The reply box starts empty. Spaces alone become a blank after trimming, and a blank day does not count.
            The learner can edit their own words later. Nobody else types them.
          </p>
        </article>
        <article className="sheet">
          <h2>3. WEEK_REPLIES files</h2>
          <p>
            The job looks at replies inside the current week and counts those whose text is non-empty after trimming.
            Four real replies and one blank line file as “4 days with a reply.”
          </p>
        </article>
      </div>
    </div>
  );
}

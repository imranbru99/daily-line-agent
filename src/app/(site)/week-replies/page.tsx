import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Week replies",
  description: "WEEK_REPLIES files how many days in the current week have a non-empty reply. replyEnabled can skip the filing.",
};

export default function WeekRepliesPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="WEEK_REPLIES"
        title="The job files a count, not a sentence"
        lede="Four days with a real reply file as “4 days with a reply.”"
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          WEEK_REPLIES receives a person and a day. It finds the Monday of that week and the Sunday that follows. It
          reads replies whose dates sit in that window and counts only those whose text is non-empty after trimming.
          The line is stored on a week file. The reply rows are left alone.
        </p>
        <p>
          The flag replyEnabled sits in install settings. While it is off, the job finishes as skipped. No week file
          is written, and a file that already exists is left untouched. While it is on, the job files the count and,
          if the person asked, leaves an in-app notice.
        </p>
        <p>
          You can run the queue from the office button or with npm run jobs. Both call the same handler. A second
          pending job for the same person and the same Monday is not added.
        </p>
      </div>
    </div>
  );
}

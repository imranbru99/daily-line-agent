import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about blank replies, WEEK_REPLIES, replyEnabled, and what staff can change.",
};

const FAQ = [
  ["Does a blank reply count?", "No. WEEK_REPLIES counts a day only when the reply is non-empty after trimming. Spaces are blank."],
  ["Will the app write my reply?", "No. The reply box starts empty. Saving a prompt does not create a reply. The week job never inserts reply text."],
  ["What does WEEK_REPLIES file?", "A line such as “4 days with a reply” for one learner and one Monday-to-Sunday week."],
  ["What is replyEnabled?", "An install flag. Off means the job skips and does not file. On means it writes the week file."],
  ["Can staff add a prompt?", "Yes. Staff may add and edit prompt sentences."],
  ["Can staff delete a user or edit roles?", "No. Those server actions refuse staff, even if the form is altered."],
];

export default function FaqPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro kicker="FAQ" title="Short answers" />
      <div className="stack">
        {FAQ.map(([q, a]) => (
          <article className="sheet" key={q}>
            <h2>{q}</h2>
            <p>{a}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

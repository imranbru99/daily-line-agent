import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Features",
  description: "Prompts, learner replies, WEEK_REPLIES, replyEnabled, CSV export, and a dark or light deep blue page.",
};

const FEATURES = [
  ["One prompt a day", "The office saves a single sentence for a date. Staff may add prompts."],
  ["A reply you type", "The learner’s box starts empty. The app does not write a reply for them."],
  ["Trim before the count", "Spaces do not count. WEEK_REPLIES uses the trimmed text."],
  ["replyEnabled", "Turn the flag off and the job skips. Turn it on and the week file is written."],
  ["CSV", "Download prompts, replies, and filed week lines from the desk or the office."],
  ["Dark and light", "Both themes stay on a deep blue page. The prompt sentence stays white."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro kicker="Desk" title="What the line keeps" lede="A short list of what this install actually does." />
      <div className="grid-3">
        {FEATURES.map(([title, copy]) => (
          <article className="sheet" key={title}>
            <h2>{title}</h2>
            <p>{copy}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

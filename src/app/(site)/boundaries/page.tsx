import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Boundaries",
  description: "Daily Line does not grade learners, draft replies, or act as care, counseling, or a live model.",
};

export default function BoundariesPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Boundaries"
        title="What this desk will not do"
        lede="The white sentence is a prompt. It is not advice, a diagnosis, or a finished answer."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Daily Line does not write a reply for the learner. It does not call a model, suggest a sentence, or score
          the words that come back. A blank day is a blank day. The count simply omits it.
        </p>
        <p>
          The desk is not counseling, medical care, or a behavior chart. If a reply needs a person, use the contact
          page to reach the office. The app will store that message. It will not email it onward.
        </p>
      </div>
    </div>
  );
}

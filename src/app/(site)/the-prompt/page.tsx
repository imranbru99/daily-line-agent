import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "The prompt",
  description: "The office writes one prompt sentence for a date. Staff may add prompts. The prompt is not a reply.",
};

export default function PromptPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Prompt"
        title="One sentence for the date"
        lede="A prompt is a question or a short invitation. It belongs to the day, not to a single learner."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          The seeded week opens with “What did you carry this morning?” Later days ask who was thanked before noon,
          where the feet stopped first, and which sound stayed after lunch. The last seeded day asks what is being set
          down before sleep. Each date holds one sentence. A second prompt for the same date is refused.
        </p>
        <p>
          Staff may add prompts. They still cannot edit roles or delete users. Those limits live in the server
          actions. Changing a prompt edits the sentence the learner sees. It does not fill in their reply.
        </p>
      </div>
    </div>
  );
}

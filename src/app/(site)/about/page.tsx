import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "About",
  description: "Daily Line is the Harbor line desk: one prompt sentence on a deep blue page, and a reply the learner types.",
};

export default function AboutPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Harbor line"
        title="A desk for one sentence and the answer you type"
        lede="Daily Line is a small classroom desk. The office writes the prompt. The learner writes the reply. The week count comes after."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          The page is deep blue so the prompt can sit in white and stay the only loud thing on the screen. Dark and
          light change how deep that blue is. The sentence stays white either way.
        </p>
        <p>
          Lena Voss keeps the office. Marcus Hale can add a prompt and run the week job. He cannot edit roles and he
          cannot delete users. Asha Quinn is the seeded learner. Her replies are short and hers. One day this week is
          left blank on purpose, and that day stays out of the filed count.
        </p>
        <p>
          The install lives in SQLite. Sessions are httpOnly cookies signed with HS256. There is no mailer, no card
          checkout, no file upload, and no live model waiting to finish a sentence.
        </p>
      </div>
    </div>
  );
}

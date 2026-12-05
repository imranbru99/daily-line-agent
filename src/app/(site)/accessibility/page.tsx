import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Daily Line keeps a skip link, labeled fields, a dark and light toggle, and white text on deep blue.",
};

export default function AccessPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro kicker="Access" title="How the blue page is built to be read" />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          The prompt sentence is white on deep blue in both themes. Light mode uses a brighter harbor blue. Dark mode
          uses a midnight blue. The toggle is in the header and on the desk spine, and the choice is stored in this
          browser.
        </p>
        <p>
          A skip link jumps to the main content. Form fields have visible labels. Focus is a white ring. The week
          board is text, so a screen reader can read the prompt, the reply, and whether the day counts. Motion is
          reduced when the system asks for it.
        </p>
      </div>
    </div>
  );
}

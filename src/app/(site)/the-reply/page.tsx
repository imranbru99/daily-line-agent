import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "The reply",
  description: "The learner types the reply. Daily Line does not write it. A blank or whitespace reply does not count.",
};

export default function ReplyPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Reply"
        title="The words have to be yours"
        lede="A day counts only when the reply is non-empty after trimming."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Asha’s counted replies are short: the blue lunch tin and a library book, a thank-you to the crossing guard,
          a stop at the bakery window, the kettle click in the staff room. The fifth day stores a reply made of
          spaces. After trimming, that body is empty, so WEEK_REPLIES leaves it out.
        </p>
        <p>
          The reply form has no sample answer waiting to be saved. Office staff can read replies. They do not get a
          box that writes one on a learner’s behalf. Deleting a reply removes it. It does not invent a replacement.
        </p>
      </div>
    </div>
  );
}

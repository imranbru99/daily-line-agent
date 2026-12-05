export function Disclaimer() {
  return (
    <p className="disclaimer">
      Daily Line keeps one prompt sentence for a date and the reply the learner types. A day counts only when that
      reply is non-empty after trimming. WEEK_REPLIES files how many days in the current week have a reply. The app
      does not write a reply for the learner, and the filed number is not a grade.
    </p>
  );
}

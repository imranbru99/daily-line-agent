"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#0c3d86", color: "#ffffff", padding: "2rem" }}>
        <h1>Daily Line needs a moment</h1>
        <p>
          The page failed before it could render. The office writes one prompt sentence. The learner types the reply.
          WEEK_REPLIES files how many days in the current week have a reply. The app does not write a reply for them.
        </p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}

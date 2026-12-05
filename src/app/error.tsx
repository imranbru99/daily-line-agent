"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap" style={{ padding: "2rem 0" }}>
      <p className="kicker">Harbor line</p>
      <h1>This page did not load</h1>
      <p>The desk hit a problem while drawing this view. A day still counts only when the reply is non-empty after trimming.</p>
      {error.digest ? <p className="muted">Reference {error.digest}</p> : null}
      <button className="btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}

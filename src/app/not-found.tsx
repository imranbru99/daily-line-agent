import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Harbor line</p>
      <h1>That page is not on the line</h1>
      <p className="lede">The address does not match a public page, a desk, or the office.</p>
      <Link className="btn" href="/">
        Back to the sentence
      </Link>
    </main>
  );
}

import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Office</p>
      <h1>That action stays with an admin</h1>
      <p className="lede">
        Staff may add prompts and run WEEK_REPLIES. Staff cannot edit roles and cannot delete users. If you came to
        type your own reply, return to the desk. The app will not write it for you.
      </p>
      <Link className="btn" href="/dashboard">
        Back to the desk
      </Link>
    </main>
  );
}

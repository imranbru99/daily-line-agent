import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { one } from "@/lib/format";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to the Daily Line desk." };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const next = one(query.next) || "/dashboard";
  return (
    <div className="wrap page-pad">
      <PageIntro kicker="Desk" title="Sign in" lede="Learners type their reply after they open the desk." />
      <LoginForm next={next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard"} />
      <p>
        Need a learner desk? <Link href="/register">Register</Link>
      </p>
      <div className="sheet" style={{ maxWidth: "40rem" }}>
        <p>Sample accounts on this install:</p>
        <ul>
          <li>admin@dailyline.test / Admin12345!</li>
          <li>staff@dailyline.test / Staff12345!</li>
          <li>user@dailyline.test / User12345!</li>
        </ul>
      </div>
    </div>
  );
}

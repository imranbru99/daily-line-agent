import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata: Metadata = {
  title: "Register",
  description: "Open a learner desk on Daily Line. New accounts are learners and type their own replies.",
};

export default function RegisterPage() {
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Desk"
        title="Open a learner desk"
        lede="Registration creates a USER account. You will type your own replies. The app will not write them."
      />
      <RegisterForm />
      <p>
        Already on the line? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}

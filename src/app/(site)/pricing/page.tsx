import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Plans",
  description: "Daily Line plans are recorded on the desk. This install does not take a card payment.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap page-pad">
      <PageIntro
        kicker="Plans"
        title="Recorded on the desk, not charged here"
        lede="There is no checkout. If a classroom wants a larger plan, they write to the desk."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article className="sheet" key={plan.id}>
            <h2>{plan.name}</h2>
            <p>
              <strong>
                {plan.price} {plan.period}
              </strong>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p style={{ marginTop: "1.2rem" }}>
        <Link className="btn" href="/contact">
          Write to the desk
        </Link>
      </p>
    </div>
  );
}

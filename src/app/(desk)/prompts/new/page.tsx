import { PageIntro } from "@/components/bits";
import { PromptForm } from "@/components/forms";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";
import { redirect } from "next/navigation";

export const metadata = { title: "New prompt" };

export default async function NewPromptPage() {
  const user = await requireUser();
  if (!can(user, "prompts.write")) redirect("/forbidden");
  return (
    <>
      <PageIntro
        kicker="Prompt"
        title="Add one sentence"
        lede="Staff may add prompts. This form does not write a learner reply."
      />
      <PromptForm surface="desk" />
    </>
  );
}

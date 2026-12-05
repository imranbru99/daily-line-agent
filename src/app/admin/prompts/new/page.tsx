import { PageIntro } from "@/components/bits";
import { PromptForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New prompt" };

export default async function AdminNewPromptPage() {
  await requirePermission("prompts.write");
  return (
    <>
      <PageIntro kicker="Prompt" title="Add a prompt" lede="One sentence for one date. The learner still has to type." />
      <PromptForm surface="admin" />
    </>
  );
}

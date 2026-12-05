import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro kicker="People" title="New account" lede="Staff can open a learner account. They cannot assign another role." />
      <UserForm
        roles={roles.map((role) => ({ id: role.id, name: role.name, email: role.name }))}
        lockRole={actor.role !== "ADMIN"}
        active
        notifyOnCount
      />
    </>
  );
}

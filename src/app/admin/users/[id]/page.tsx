import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.write");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker={person.role.name} title={person.name} lede={person.email} />
      <UserForm
        id={person.id}
        name={person.name}
        email={person.email}
        phone={person.phone}
        address={person.address}
        roleId={person.roleId}
        active={person.active}
        notifyOnCount={person.notifyOnCount}
        roles={roles.map((role) => ({ id: role.id, name: role.name, email: role.name }))}
        lockRole={actor.role !== "ADMIN"}
      />
      {actor.role === "ADMIN" ? (
        <form action={deleteUser}>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Delete this account and its replies
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete users.</p>
      )}
    </>
  );
}

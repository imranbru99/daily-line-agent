import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({ include: { permissions: true }, orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro
        kicker="Roles"
        title="ADMIN, STAFF, USER"
        lede="Staff cannot edit roles. The edit screen and the server action both refuse them."
      />
      <div className="stack">
        {roles.map((role) => (
          <article className="sheet" key={role.id}>
            <h2>{role.name}</h2>
            <p>{role.description}</p>
            <p className="muted">{role.permissions.length} permissions</p>
            {actor.role === "ADMIN" ? <Link href={`/admin/roles/${role.id}`}>Edit role</Link> : <p>View only for staff.</p>}
          </article>
        ))}
      </div>
    </>
  );
}

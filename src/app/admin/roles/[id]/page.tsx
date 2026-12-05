import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { saveRole } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit role" };

export default async function RoleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("roles.write");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({ where: { id }, include: { permissions: true } });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <>
      <Flash error={one(query.error)} saved={one(query.saved)} />
      <PageIntro kicker="Role" title={role.name} lede="ADMIN keeps delete and role edit. STAFF cannot receive either." />
      <form className="fields" action={saveRole}>
        <input type="hidden" name="id" value={role.id} />
        <label>
          Description
          <textarea name="description" defaultValue={role.description} required minLength={8} />
        </label>
        {permissions.map((permission) => (
          <label className="check" key={permission.id}>
            <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
            <span>
              <strong>{permission.name}</strong> — {permission.description}
            </span>
          </label>
        ))}
        <button className="btn" type="submit">
          Save role
        </button>
      </form>
    </>
  );
}

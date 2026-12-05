import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { STAFF_EXCLUDED } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  return (
    <>
      <PageIntro
        kicker="Permissions"
        title="What each key allows"
        lede="Staff are withheld from users.delete and roles.write. They keep prompts.write so they may add prompts."
      />
      <div className="stack">
        {permissions.map((permission) => (
          <article className="sheet" key={permission.id}>
            <h2>{permission.key}</h2>
            <p>{permission.description}</p>
            {STAFF_EXCLUDED.includes(permission.key as (typeof STAFF_EXCLUDED)[number]) ? (
              <p className="muted">Withheld from staff.</p>
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}

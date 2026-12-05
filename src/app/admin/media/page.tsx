import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker="Media" title="Path register" lede="This list stores paths. Nothing is uploaded." />
      {assets.map((asset) => (
        <form className="fields sheet" action={saveMedia} key={asset.id} style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={asset.id} />
          <label>
            Name
            <input name="name" defaultValue={asset.name} />
          </label>
          <label>
            Path
            <input name="path" defaultValue={asset.path} />
          </label>
          <label>
            Mime
            <input name="mime" defaultValue={asset.mime} />
          </label>
          <label>
            Note
            <textarea name="note" defaultValue={asset.note} />
          </label>
          <button className="btn" type="submit">
            Save row
          </button>
        </form>
      ))}
      {assets.map((asset) => (
        <form action={deleteMedia} key={`del-${asset.id}`}>
          <input type="hidden" name="id" value={asset.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Remove {asset.name}
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete
          </button>
        </form>
      ))}
      <h2>New row</h2>
      <form className="fields" action={saveMedia}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" required />
        </label>
        <label>
          Mime
          <input name="mime" defaultValue="text/plain" />
        </label>
        <label>
          Note
          <textarea name="note" />
        </label>
        <button className="btn" type="submit">
          Add row
        </button>
      </form>
    </>
  );
}

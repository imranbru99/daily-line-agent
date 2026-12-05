import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <PageIntro kicker="Quotes" title="Lines from the desk" />
      {quotes.map((quote) => (
        <form className="fields sheet" key={quote.id} action={saveTestimonial} style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={quote.id} />
          <label>
            Name
            <input name="name" defaultValue={quote.name} />
          </label>
          <label>
            Role
            <input name="role" defaultValue={quote.role} />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={quote.quote} />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={quote.published} />
            Published
          </label>
          <button className="btn" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`del-${quote.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Remove {quote.name}
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete
          </button>
        </form>
      ))}
      <h2>New quote</h2>
      <form className="fields" action={saveTestimonial}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Order
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          Published
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
    </>
  );
}

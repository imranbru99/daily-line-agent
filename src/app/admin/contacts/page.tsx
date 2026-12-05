import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Messages" title="Contact form" lede="These stay on the desk. No email is sent." />
      <ul>
        {messages.map((message) => (
          <li key={message.id}>
            <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link> · {message.name} · {formatStamp(message.createdAt)}
          </li>
        ))}
      </ul>
    </>
  );
}

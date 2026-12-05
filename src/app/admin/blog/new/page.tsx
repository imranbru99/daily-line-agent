import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <>
      <PageIntro kicker="Journal" title="New post" />
      <PostForm authorName={actor.name} published />
    </>
  );
}

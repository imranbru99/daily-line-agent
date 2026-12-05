import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm, ProfileForm } from "@/components/forms";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  return (
    <>
      <Flash saved={one(query.saved)} />
      <PageIntro kicker="Profile" title={user.name} lede={user.email} />
      <ProfileForm name={user.name} phone={user.phone} address={user.address} />
      <h2>Password</h2>
      <PasswordForm />
    </>
  );
}

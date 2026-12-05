"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  if (name.length < 2) return { error: "Enter a name." };
  await prisma.user.update({
    where: { id: actor.id },
    data: { name, phone, address },
  });
  await writeAudit(actor.id, "user.profile", "User", actor.id, `Updated profile for ${actor.email}.`);
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  redirect("/profile?saved=1");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("replacement") || "");
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) return { error: "Account missing." };
  const match = await bcrypt.compare(current, user.passwordHash);
  if (!match) return { error: "The current password does not match." };
  if (next.length < 8 || next.length > 72) return { error: "Use a password of 8 to 72 characters." };
  await prisma.user.update({
    where: { id: actor.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  await writeAudit(actor.id, "user.password", "User", actor.id, "Changed password.");
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}

export async function savePreferences(formData: FormData) {
  const actor = await requireUser();
  const notifyOnCount = formData.get("notifyOnCount") === "on";
  await prisma.user.update({ where: { id: actor.id }, data: { notifyOnCount } });
  await writeAudit(
    actor.id,
    "user.preferences",
    "User",
    actor.id,
    notifyOnCount
      ? "In-app notices on when WEEK_REPLIES files a week."
      : "In-app notices off for week filings.",
  );
  revalidatePath("/settings");
  revalidatePath("/notifications");
  redirect("/settings?saved=1");
}

export async function markNotificationRead(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  await prisma.notification.updateMany({
    where: { id, userId: actor.id },
    data: { read: true },
  });
  revalidatePath("/notifications");
  redirect("/notifications?saved=1");
}

export async function markAllRead() {
  const actor = await requireUser();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications?saved=1");
}

import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function replyEnabled() {
  return (await getSetting("replyEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName] = await Promise.all([
    getSetting("companyName", "Daily Line"),
    getSetting("supportEmail", "desk@dailyline.test"),
    getSetting("deskName", "Harbor line"),
  ]);
  return { companyName, supportEmail, deskName };
}

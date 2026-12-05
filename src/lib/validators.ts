import { isDayKey, todayKey } from "@/lib/format";

export type PromptInput = { dayKey: string; sentence: string };
export type ReplyInput = { dayKey: string; body: string };

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function parsePrompt(formData: FormData): { ok: true; data: PromptInput } | { ok: false; error: string } {
  const dayKey = String(formData.get("dayKey") || "").trim();
  const sentence = String(formData.get("sentence") || "").trim().replace(/\s+/g, " ");
  if (!isDayKey(dayKey)) return { ok: false, error: "Choose a real calendar day." };
  if (sentence.length > 180) return { ok: false, error: "Keep the prompt to 180 characters." };
  const words = sentence.split(" ").filter(Boolean);
  if (words.length < 4 || sentence.length < 12) {
    return { ok: false, error: "Write a full prompt sentence, such as What did you carry this morning?" };
  }
  if (!/[.!?]$/.test(sentence)) return { ok: false, error: "End the prompt with a question mark or a period." };
  return { ok: true, data: { dayKey, sentence } };
}

export function parseReply(formData: FormData): { ok: true; data: ReplyInput } | { ok: false; error: string } {
  const dayKey = String(formData.get("dayKey") || "").trim();
  const body = String(formData.get("body") ?? "").trim().replace(/\s+/g, " ");
  if (!isDayKey(dayKey)) return { ok: false, error: "Choose a real calendar day." };
  if (dayKey > todayKey()) return { ok: false, error: "A reply cannot be dated after today." };
  if (body.length > 400) return { ok: false, error: "Keep the reply to 400 characters." };
  return { ok: true, data: { dayKey, body } };
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "line";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/dashboard";
  }
  return value;
}

export function lineSurface(value: FormDataEntryValue | null) {
  return String(value || "") === "admin" ? "admin" : "desk";
}

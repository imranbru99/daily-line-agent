"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canWritePrompts } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { lineSurface, parsePrompt } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/prompts");
  revalidatePath("/week");
  revalidatePath("/admin");
  revalidatePath("/admin/prompts");
}

export async function savePrompt(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWritePrompts(actor)) return { error: "Your role cannot add prompts." };

  const parsed = parsePrompt(formData);
  if (!parsed.ok) return { error: parsed.error };

  const id = String(formData.get("id") || "");
  const surface = lineSurface(formData.get("surface"));
  const detail = `${parsed.data.dayKey}: ${parsed.data.sentence}`;

  try {
    if (id) {
      const existing = await prisma.prompt.findUnique({ where: { id } });
      if (!existing) return { error: "That prompt is no longer on the line." };
      if (existing.dayKey !== parsed.data.dayKey) {
        const replies = await prisma.reply.count({ where: { dayKey: existing.dayKey } });
        if (replies > 0) {
          return { error: "Replies already sit on this day. Keep the date and edit the sentence." };
        }
      }
      await prisma.prompt.update({
        where: { id },
        data: { dayKey: parsed.data.dayKey, sentence: parsed.data.sentence },
      });
      await writeAudit(actor.id, "prompt.update", "Prompt", id, detail);
      refresh();
      redirect(surface === "admin" ? `/admin/prompts/${id}?saved=1` : `/prompts/${id}?saved=1`);
    }

    const created = await prisma.prompt.create({
      data: { dayKey: parsed.data.dayKey, sentence: parsed.data.sentence, authorId: actor.id },
    });
    await writeAudit(actor.id, "prompt.create", "Prompt", created.id, `${detail} No reply was written.`);
    refresh();
    redirect(surface === "admin" ? `/admin/prompts/${created.id}?saved=1` : `/prompts/${created.id}?saved=1`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "That date already has a prompt. Edit the existing sentence." };
    }
    throw error;
  }
}

export async function deletePrompt(formData: FormData) {
  const actor = await requireUser();
  if (!canWritePrompts(actor)) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const surface = lineSurface(formData.get("surface"));
  const back = surface === "admin" ? `/admin/prompts/${id}` : `/prompts/${id}`;
  const prompt = await prisma.prompt.findUnique({ where: { id } });
  if (!prompt) redirect(surface === "admin" ? "/admin/prompts" : "/prompts");
  if (formData.get("confirm") !== "on") redirect(`${back}?error=confirm`);
  const replies = await prisma.reply.count({ where: { dayKey: prompt.dayKey } });
  if (replies > 0) redirect(`${back}?error=replies`);
  await prisma.prompt.delete({ where: { id } });
  await writeAudit(actor.id, "prompt.delete", "Prompt", id, `Removed the prompt for ${prompt.dayKey}.`);
  refresh();
  redirect(surface === "admin" ? "/admin/prompts?saved=1" : "/prompts?saved=1");
}

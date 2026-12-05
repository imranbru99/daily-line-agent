import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllReplies(user: SessionUser) {
  return can(user, "replies.read.all");
}

export function canWritePrompts(user: SessionUser) {
  return can(user, "prompts.write");
}

export function canWriteOwnReply(user: SessionUser) {
  return can(user, "replies.write.own");
}

export function canDeleteReplies(user: SessionUser) {
  return can(user, "replies.delete");
}

export function canReadReplies(user: SessionUser) {
  return can(user, "replies.read.own") || can(user, "replies.read.all");
}

export function visibleReplies(user: SessionUser, extra: Prisma.ReplyWhereInput = {}): Prisma.ReplyWhereInput {
  if (seesAllReplies(user)) return extra;
  return { AND: [{ userId: user.id }, extra] };
}

export function canViewReply(user: SessionUser, ownerId: string) {
  if (seesAllReplies(user)) return true;
  return can(user, "replies.read.own") && user.id === ownerId;
}

export function canEditOwnReply(user: SessionUser, ownerId: string) {
  return canWriteOwnReply(user) && user.id === ownerId;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

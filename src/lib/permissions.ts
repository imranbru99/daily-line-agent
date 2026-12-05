export const PERMISSIONS = [
  {
    key: "prompts.read",
    name: "Read prompts",
    description: "Read the one prompt sentence written for each date.",
  },
  {
    key: "prompts.write",
    name: "Write prompts",
    description: "Add and edit the prompt sentence for a date. Staff may add prompts.",
  },
  {
    key: "replies.read.own",
    name: "Read own replies",
    description: "View the signed-in learner's replies and filed week lines.",
  },
  {
    key: "replies.write.own",
    name: "Write own replies",
    description: "Type and edit the signed-in learner's reply. The app does not write it for them.",
  },
  {
    key: "replies.read.all",
    name: "Read every reply",
    description: "View replies for every learner on this install.",
  },
  {
    key: "replies.delete",
    name: "Delete replies",
    description: "Remove a learner reply. Deleting does not compose a replacement.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details. Role changes stay with an admin.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its replies. Admins only. Staff cannot delete users.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot edit roles.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the WEEK_REPLIES queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due WEEK_REPLIES jobs and enqueue a week filing.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the replyEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit plans, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.lines",
    name: "Export the line",
    description: "Download a CSV of every prompt, reply, and filed week count.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["prompts.read", "replies.read.own", "replies.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnCount: boolean;
  role: AppRole;
  permissions: string[];
};

export type FormState = { error: string };

export type PersonOption = { id: string; name: string; email: string };

export type DayCell = {
  dayKey: string;
  prompt: string;
  promptId: string;
  replyId: string;
  body: string | null;
  counts: boolean;
};

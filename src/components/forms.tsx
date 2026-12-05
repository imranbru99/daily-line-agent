"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { savePrompt } from "@/server/prompt-actions";
import { saveReply } from "@/server/reply-actions";
import { todayKey } from "@/lib/format";
import type { FormState, PersonOption } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a learner desk"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={4} maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={12} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send to the desk"}
      </button>
    </form>
  );
}

export function ProfileForm({ name, phone, address }: { name: string; phone: string; address: string }) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="replacement" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

export function PromptForm({
  id,
  dayKey,
  sentence,
  surface,
}: {
  id?: string;
  dayKey?: string;
  sentence?: string;
  surface: "admin" | "desk";
}) {
  const [state, action, pending] = useActionState(savePrompt, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="surface" value={surface} />
      <label>
        Date
        <input name="dayKey" type="date" defaultValue={dayKey || todayKey()} required />
      </label>
      <label>
        Prompt sentence
        <textarea
          name="sentence"
          defaultValue={sentence || ""}
          required
          maxLength={180}
          placeholder="What did you carry this morning?"
        />
      </label>
      <p className="muted">This saves the prompt only. Daily Line does not write a reply for the learner.</p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Update prompt" : "Add prompt"}
      </button>
    </form>
  );
}

export function ReplyForm({ id, dayKey, body }: { id?: string; dayKey: string; body?: string }) {
  const [state, action, pending] = useActionState(saveReply, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="dayKey" value={dayKey} />
      <label>
        Your reply
        <textarea name="body" defaultValue={body ?? ""} maxLength={400} />
      </label>
      <p className="muted">Type your own words. A day counts only when the reply is non-empty after trimming. Leave it blank and the day stays off the count. The desk will not fill this in for you.</p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save my reply"}
      </button>
    </form>
  );
}

export function UserForm({
  id,
  name,
  email,
  phone,
  address,
  roleId,
  active,
  notifyOnCount,
  roles,
  lockRole,
}: {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  roleId?: string;
  active?: boolean;
  notifyOnCount?: boolean;
  roles: PersonOption[];
  lockRole: boolean;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      {lockRole ? (
        <p className="muted">Staff cannot edit roles. New accounts open as learners.</p>
      ) : (
        <label>
          Role
          <select name="roleId" defaultValue={roleId || roles[0]?.id}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={active !== false} />
        Active
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnCount" defaultChecked={notifyOnCount !== false} />
        Notice when WEEK_REPLIES files a week
      </label>
      <label>
        {id ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={id ? undefined : 8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  id,
  title,
  slug,
  excerpt,
  content,
  authorName,
  published,
}: {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  authorName?: string;
  published?: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={title} required />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={slug} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={excerpt} required />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={content} required style={{ minHeight: "16rem" }} />
      </label>
      <label>
        Author name
        <input name="authorName" defaultValue={authorName} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={published !== false} />
        Published
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}

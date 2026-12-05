# Daily Line

Daily Line is a deep blue page with one white prompt sentence. An admin, or a staff member, writes that sentence for a date. The learner types the reply. The reply box starts empty. The app does not write a reply for them.

A day counts only when the reply is non-empty after trimming. Spaces are blank. WEEK_REPLIES files how many days in the current week, Monday through Sunday, have a reply. Four counted days file as “4 days with a reply.” The seeded week keeps four short replies and one blank reply, so the filed count is 4.

The install flag `replyEnabled` decides whether the job files or skips. When the flag is off, replies can still be saved and the job records a skip without writing a week file. When the flag is on, the file stores the count and the line. People who ask for notices see an in-app message when a week is filed. No email is sent.

Website: https://imrandev.bd

## Features

- **One prompt a day.** The office saves a single sentence for a date. Staff may add prompts.
- **A reply you type.** The learner’s box starts empty. The app does not write a reply for them.
- **Trim before the count.** Spaces do not count. WEEK_REPLIES uses the trimmed text.
- **replyEnabled.** Turn the flag off and the job skips. Turn it on and the week file is written.
- **CSV.** Download prompts, replies, and filed week lines from the desk or the office.
- **Dark and light.** Both themes stay on a deep blue page. The prompt sentence stays white.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 sessions in an httpOnly cookie. Middleware guards the desk, the office, and the CSV routes. There is no Redis, no email delivery, no checkout, no file upload, and no live model.

## Roles

ADMIN, STAFF, and USER. A learner reads prompts and types their own replies. Staff may add prompts, run WEEK_REPLIES, and edit the journal. Staff cannot edit roles and cannot delete users. Those refusals live in the server actions, not only in the screens. An admin keeps both permissions, and the role editor will not strip them from ADMIN or grant them to STAFF.

## Jobs

`npm run jobs` processes due WEEK_REPLIES jobs. The office overview and the jobs page each include a button that runs the same handler. Enqueue a person and any day inside the week you want filed. A second pending job for the same person and the same Monday is not added. The handler counts trimmed replies. It does not create reply text.

## Desk

Today, the prompt list, replies, this week’s seven days, the archive of filed lines, CSV, a guide, notices, profile, and preferences. The public site has an about page, how it works, the prompt, the reply, week replies, features, plans, a journal, FAQ, contact, privacy, terms, boundaries, and an accessibility note. Dark and light themes share the deep blue page. The prompt sentence stays white.

## Sample accounts

- admin@dailyline.test / Admin12345!
- staff@dailyline.test / Staff12345!
- user@dailyline.test / User12345!

The learner account is seeded with four real replies and one blank reply in the current week. After seeding, the current week file is “4 days with a reply” and replyEnabled is on. One of the prompts is “What did you carry this morning?”

## Scripts

- `npm run dev` starts the app
- `npm run build` builds for production
- `npm run jobs` processes the queue
- `npm run db:seed` loads the sample desk
- `npm run db:migrate` applies Prisma migrations

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99

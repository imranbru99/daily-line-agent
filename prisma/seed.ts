import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { WEEK_REPLIES, countLine, countsAsReply } from "../src/lib/filing";
import { addDays, todayKey, weekEndKey, weekStartKey } from "../src/lib/format";
import { enqueueWeekReplies, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.weekFile.deleteMany();
  await prisma.reply.deleteMany();
  await prisma.prompt.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Daily Line install, including role permissions, account deletion, and the replyEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Harbor desk. May add prompts and run WEEK_REPLIES. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Learner desk. Read the prompt and type a reply. The app does not write the reply.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff must not hold role edit or user delete.");
  }
  if (!staffKeys.has("prompts.write")) {
    throw new Error("Staff must be able to add prompts.");
  }
  const learnerPerms = await prisma.rolePermission.findMany({
    where: { roleId: userRole.id },
    include: { permission: true },
  });
  if (learnerPerms.some((row) => row.permission.key === "prompts.write")) {
    throw new Error("Learners must not write prompts.");
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@dailyline.test",
      passwordHash: adminHash,
      name: "Lena Voss",
      phone: "415-555-0142",
      address: "9 Harbor Steps, Office",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@dailyline.test",
      passwordHash: staffHash,
      name: "Marcus Hale",
      phone: "415-555-0168",
      address: "9 Harbor Steps, Desk 2",
      roleId: staffRole.id,
    },
  });
  const learner = await prisma.user.create({
    data: {
      email: "user@dailyline.test",
      passwordHash: userHash,
      name: "Asha Quinn",
      phone: "415-555-0186",
      address: "14 Cedar Walk",
      roleId: userRole.id,
      notifyOnCount: true,
    },
  });

  const today = todayKey();
  const thisWeek = weekStartKey(today);
  const elapsed: string[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const key = addDays(thisWeek, offset);
    if (key <= today) elapsed.push(key);
  }
  if (elapsed.length < 5) {
    throw new Error(`The current week only has ${elapsed.length} days on or before today. Seed needs five.`);
  }
  const repliedDays = elapsed.slice(0, 4);
  const blankDay = elapsed[elapsed.length - 1];
  if (repliedDays.includes(blankDay)) {
    throw new Error("The blank day must be a different date from the four replies.");
  }

  const replies = [
    ["What did you carry this morning?", "The blue lunch tin and a library book."],
    ["Who did you thank before noon?", "I thanked the crossing guard."],
    ["Where did your feet stop first?", "They stopped at the bakery window."],
    ["What sound stayed with you after lunch?", "The kettle click in the staff room."],
  ] as const;
  const blankPrompt = "What are you setting down before sleep?";
  const blankBody = "   ";

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Daily Line" },
      { key: "supportEmail", value: "desk@dailyline.test" },
      { key: "deskName", value: "Harbor line" },
      { key: "replyEnabled", value: "false" },
    ],
  });

  for (let index = 0; index < repliedDays.length; index += 1) {
    const [sentence, body] = replies[index];
    await prisma.prompt.create({
      data: { dayKey: repliedDays[index], sentence, authorId: admin.id },
    });
    await prisma.reply.create({
      data: { userId: learner.id, dayKey: repliedDays[index], body },
    });
  }
  await prisma.prompt.create({
    data: { dayKey: blankDay, sentence: blankPrompt, authorId: admin.id },
  });
  await prisma.reply.create({
    data: { userId: learner.id, dayKey: blankDay, body: blankBody },
  });

  const weekRows = await prisma.reply.findMany({
    where: { userId: learner.id, dayKey: { gte: thisWeek, lte: weekEndKey(thisWeek) } },
  });
  const counted = weekRows.filter((row) => countsAsReply(row.body)).length;
  if (weekRows.length !== 5 || counted !== 4) {
    throw new Error(`Expected 5 reply rows and 4 that count. Found ${weekRows.length} rows and ${counted} counted.`);
  }
  if (weekRows.some((row) => row.body.trim().length === 0) === false) {
    throw new Error("One seeded reply must be empty after trimming.");
  }

  const before = await prisma.reply.count();
  await enqueueWeekReplies(admin.id, { userId: learner.id, weekKey: thisWeek });
  const skippedRun = await processDueJobs();
  if (skippedRun.skipped !== 1 || skippedRun.completed !== 0) {
    throw new Error(`Seed expected one skip while replyEnabled is off. Skipped ${skippedRun.skipped}.`);
  }
  const earlyFiles = await prisma.weekFile.count();
  if (earlyFiles !== 0) throw new Error("A skip must not file a week.");
  if ((await prisma.reply.count()) !== before) {
    throw new Error("WEEK_REPLIES must not write a reply.");
  }

  await prisma.setting.update({ where: { key: "replyEnabled" }, data: { value: "true" } });
  await enqueueWeekReplies(admin.id, { userId: learner.id, weekKey: thisWeek });
  const filedRun = await processDueJobs();
  if (filedRun.completed !== 1 || filedRun.skipped !== 0) {
    throw new Error(`Seed expected one filed week. Completed ${filedRun.completed}, skipped ${filedRun.skipped}.`);
  }
  if ((await prisma.reply.count()) !== before) {
    throw new Error("Filing the week must not write a reply.");
  }

  const current = await prisma.weekFile.findUnique({
    where: { userId_weekKey: { userId: learner.id, weekKey: thisWeek } },
  });
  if (!current || current.replyDays !== 4 || current.line !== countLine(4) || current.line !== "4 days with a reply") {
    throw new Error(`Current week must file 4 days with a reply. Found ${current?.line ?? "nothing"}.`);
  }
  const notice = await prisma.notification.findFirst({
    where: { userId: learner.id, body: { contains: "4 days with a reply" } },
  });
  if (!notice) throw new Error("Expected a notice for the current week filing.");

  const jobs = await prisma.job.findMany({ where: { type: WEEK_REPLIES } });
  if (jobs.length !== 2) throw new Error(`Expected two WEEK_REPLIES jobs. Found ${jobs.length}.`);

  const carry = await prisma.prompt.findFirst({ where: { sentence: "What did you carry this morning?" } });
  if (!carry) throw new Error("The carry prompt must be seeded.");

  await prisma.blogPost.create({
    data: {
      slug: "one-white-sentence",
      title: "One white sentence on a deep blue page",
      excerpt: "Daily Line opens with a single prompt. The reply is a separate act, and the desk does not perform it.",
      authorName: "Lena Voss",
      published: true,
      publishedAt: new Date("2026-11-03T15:00:00.000Z"),
      content: article([
        "The front page is a deep blue field and one white sentence. That sentence is the prompt for a date, the kind of line the office writes: What did you carry this morning? Who did you thank before noon? The type is large because the prompt is the whole invitation. Dark and light change the depth of the blue. They do not change the sentence to another color.",
        "A prompt belongs to the date, not to one learner. Staff may add the next sentence. Saving it does not open a reply, and it does not drop sample words into anyone’s box. Asha still has to type the lunch tin, the crossing guard, the bakery window, and the kettle click herself.",
        "If the office has not written today’s sentence, the page says so. It does not invent a question and it does not invent an answer. The learner waits, or they open a day that already has a prompt.",
        "The rest of the site — the journal, the plans, the contact form — sits under that sentence. None of it grades the reply that comes back.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "what-week-replies-files",
      title: "What WEEK_REPLIES files",
      excerpt: "The job counts days in the current week whose reply is non-empty after trimming, then writes a line such as 4 days with a reply.",
      authorName: "Lena Voss",
      published: true,
      publishedAt: new Date("2026-11-12T15:00:00.000Z"),
      content: article([
        "WEEK_REPLIES is a job. It receives a person and a day, finds the Monday of that week, and reads replies dated through the following Sunday. It counts a day only when the reply text is non-empty after trimming. Four counted days become the line “4 days with a reply.” One counted day becomes “1 day with a reply.”",
        "The job does not write a reply. It does not edit a reply. It stores the number and the line on a week file, and if the learner asked, it leaves an in-app notice. Mail is not sent.",
        "The flag replyEnabled sits in install settings. While it is off, the job finishes as skipped. No week file is created, and a file that already exists is left untouched. While it is on, the job files the count. You can run the queue from the office button or with npm run jobs. A second pending job for the same person and the same Monday is not added.",
        "A week with only blank replies can be filed as zero if you enqueue it. The number is still a count of days, not a grade.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "a-blank-line-does-not-count",
      title: "A blank line does not count",
      excerpt: "Spaces are empty after trimming. The seeded week keeps four short replies and one blank day, and the file says 4.",
      authorName: "Lena Voss",
      published: true,
      publishedAt: new Date("2026-11-20T15:00:00.000Z"),
      content: article([
        "Asha’s seeded week has four replies with words in them and one reply made of spaces. The words are ordinary: a blue lunch tin and a library book, a thank-you to the crossing guard, a stop at the bakery window, the kettle click in the staff room. The fifth body looks like a reply row in the table and counts as nothing once it is trimmed.",
        "The form allows that on purpose. Leaving the box empty saves a blank day. The day stays on the board so you can see it, and WEEK_REPLIES leaves it out of the number. If you later type a sentence, the next filing includes the day. If you delete the reply, the day drops out again. Nothing is written in your place.",
        "Staff can read the blank row. They cannot turn it into a sentence from the office. The delete action removes the row. It does not compose a substitute.",
        "That is the whole rule. Non-empty after trimming counts. Everything else waits.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Asha Quinn",
        role: "Learner",
        quote: "I typed the lunch tin myself. The box stayed empty until I did, and the blank day stayed off the count.",
        sortOrder: 1,
      },
      {
        name: "Marcus Hale",
        role: "Staff",
        quote: "I can add the next prompt. I cannot change who is an admin, and I cannot delete a person.",
        sortOrder: 2,
      },
      {
        name: "Lena Voss",
        role: "Office",
        quote: "WEEK_REPLIES wrote 4 days with a reply. It did not invent the fifth sentence.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Open line",
        price: "$0",
        period: "on this install",
        description: "One learner, prompts from the office, and the week count.",
        features: "One prompt per date\nLearner types the reply\nWEEK_REPLIES filing\nCSV of your own replies",
        highlighted: true,
        sortOrder: 1,
      },
      {
        name: "Classroom line",
        price: "$24",
        period: "per month, recorded only",
        description: "A note the office can keep for a class. This page does not charge a card.",
        features: "Several learner desks\nStaff may add prompts\nShared week files\nNo checkout on this install",
        sortOrder: 2,
      },
      {
        name: "Harbor hall",
        price: "Write to the desk",
        period: "",
        description: "A larger hall still keeps one prompt sentence per date.",
        features: "Same reply rule\nreplyEnabled stays an install flag\nAsk before adding desks",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "White sentence mark",
        path: "/icon",
        mime: "image/png",
        note: "Drawn by the icon route. The register stores the path. Nothing is uploaded.",
      },
      {
        name: "Week board",
        path: "/week",
        mime: "text/html",
        note: "Seven days on the desk. Blank replies stay visible and uncounted.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Ruth Quinn",
      email: "ruth@example.com",
      subject: "Blank day on the line",
      message: "Asha left one reply empty on purpose. Please confirm a blank line does not count toward the week.",
    },
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

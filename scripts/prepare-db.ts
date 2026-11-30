/**
 * Runs on every deploy, after `prisma migrate deploy`.
 * - A brand-new database gets the starting catalogue (categories, the two mats, settings).
 *   An existing one is never re-seeded, so edits made in the dashboard are kept.
 * - If ADMIN_EMAIL and ADMIN_PASSWORD are set, that account exists as an active OWNER
 *   with that password after every deploy (created, or reset if it differs).
 *   Remove ADMIN_PASSWORD once signed in, so a password changed in the dashboard stays.
 */
import { execFileSync } from "node:child_process";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

(async () => {
  if ((await prisma.category.count()) === 0) {
    console.log("prepare-db: empty database, adding the starting catalogue");
    execFileSync("npx", ["tsx", "prisma/seed.ts"], { stdio: "inherit" });
  } else {
    console.log("prepare-db: catalogue already present, leaving it as it is");
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) console.warn("prepare-db: ADMIN_PASSWORD is shorter than 10 characters; consider a longer one");
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (!existing) {
      await prisma.adminUser.create({
        data: { email, name: process.env.ADMIN_NAME || "Owner", passwordHash: await bcrypt.hash(password, 12), role: "OWNER" },
      });
      console.log(`prepare-db: created the owner account ${email}`);
    } else if (!(await bcrypt.compare(password, existing.passwordHash)) || !existing.active) {
      await prisma.adminUser.update({ where: { email }, data: { passwordHash: await bcrypt.hash(password, 12), active: true, role: "OWNER" } });
      console.log(`prepare-db: reset ${email} to the password in ADMIN_PASSWORD`);
    } else {
      console.log(`prepare-db: owner account ${email} is ready`);
    }
  } else {
    console.log(`prepare-db: ADMIN_EMAIL/ADMIN_PASSWORD not set; ${await prisma.adminUser.count()} dashboard account(s) exist`);
  }
  await prisma.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});

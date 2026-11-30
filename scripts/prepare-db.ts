/**
 * Runs on every deploy, after `prisma migrate deploy`.
 * - A brand-new database gets the starting catalogue (categories, the two mats, settings).
 *   An existing one is never re-seeded, so edits made in the dashboard are kept.
 * - If ADMIN_EMAIL and ADMIN_PASSWORD are set and no dashboard account exists yet,
 *   it creates the first OWNER account. It never changes an existing account.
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
  if ((await prisma.adminUser.count()) > 0) {
    console.log("prepare-db: dashboard accounts already exist");
  } else if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
    await prisma.adminUser.create({
      data: { email, name: process.env.ADMIN_NAME || "Owner", passwordHash: await bcrypt.hash(password, 12), role: "OWNER" },
    });
    console.log(`prepare-db: created the owner account ${email}`);
  } else {
    console.log("prepare-db: no dashboard account yet; set ADMIN_EMAIL and ADMIN_PASSWORD, or run npm run admin:create");
  }
  await prisma.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});

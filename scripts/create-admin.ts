/**
 * Creates (or resets) a dashboard account.
 *   npm run admin:create -- owner@example.com "Name" "a-strong-password" OWNER
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const [email, name, password, role = "OWNER"] = process.argv.slice(2);
if (!email || !name || !password) {
  console.error('Usage: npm run admin:create -- <email> "<name>" "<password>" [OWNER|MANAGER|STAFF]');
  process.exit(1);
}
if (password.length < 10) {
  console.error("Password must be at least 10 characters.");
  process.exit(1);
}
if (!["OWNER", "MANAGER", "STAFF"].includes(role)) {
  console.error("Role must be OWNER, MANAGER or STAFF.");
  process.exit(1);
}
const prisma = new PrismaClient();
(async () => {
  const passwordHash = await bcrypt.hash(password, 12);
  const e = email.trim().toLowerCase();
  await prisma.adminUser.upsert({ where: { email: e }, update: { name, passwordHash, role, active: true }, create: { email: e, name, passwordHash, role } });
  console.log(`Admin ${e} (${role}) is ready. Sign in at /admin/login`);
  await prisma.$disconnect();
})();

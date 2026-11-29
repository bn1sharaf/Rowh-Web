// Usage: npm run admin:create -- owner@example.com "الاسم" "StrongPassword123" [OWNER|MANAGER|STAFF]
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const args = process.argv.slice(2);
const ifMissing = args.includes("--if-missing");
const [email, name, password, role = "OWNER"] = args.filter((a) => a !== "--if-missing");
if (!email || !name || !password) {
  console.error('Usage: npm run admin:create -- email "Name" "password" [OWNER|MANAGER|STAFF]');
  process.exit(1);
}
if (password.length < 10) { console.error("Password must be at least 10 characters."); process.exit(1); }
if (!["OWNER", "MANAGER", "STAFF"].includes(role)) { console.error("Role must be OWNER, MANAGER or STAFF."); process.exit(1); }
const db = new PrismaClient();
if (ifMissing && (await db.adminUser.findUnique({ where: { email: email.toLowerCase() } }))) {
  console.log("Admin already exists, leaving it unchanged.");
  await db.$disconnect();
  process.exit(0);
}
const passwordHash = await bcrypt.hash(password, 12);
const u = await db.adminUser.upsert({ where: { email: email.toLowerCase() }, update: { name, passwordHash, role, active: true }, create: { email: email.toLowerCase(), name, passwordHash, role } });
console.log(`Admin ready: ${u.email} (${u.role})`);
await db.$disconnect();

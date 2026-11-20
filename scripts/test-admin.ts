import "./env";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { randomBytes } from "node:crypto";
import { writeFile, mkdir } from "node:fs/promises";
const db = new PrismaClient();
async function main() {
  if (!process.env.DATABASE_URL?.includes("127.0.0.1"))
    throw Error("Test accounts are restricted to the local database.");
  const email = `qa-${randomBytes(5).toString("hex")}@example.test`;
  const password = randomBytes(32).toString("base64url");
  const id = randomBytes(12).toString("hex");
  const user = await db.user.create({
    data: {
      id,
      name: "Local QA administrator",
      email,
      emailVerified: true,
      role: "admin",
      accounts: {
        create: {
          accountId: id,
          providerId: "credential",
          password: await hashPassword(password),
        },
      },
    },
  });
  await mkdir(".local", { recursive: true });
  await writeFile(
    ".local/test-admin.json",
    JSON.stringify({ email, password, id: user.id }),
    { mode: 0o600 },
  );
  console.log(
    "Local test administrator provisioned. Credentials are in ignored .local/test-admin.json.",
  );
}
main().finally(() => db.$disconnect());

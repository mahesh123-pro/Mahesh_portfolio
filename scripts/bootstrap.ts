import "./env";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { randomBytes } from "node:crypto";
const db = new PrismaClient();
async function main() {
  const values = z
    .object({
      ADMIN_EMAIL: z.email(),
      ADMIN_PASSWORD: z.string().min(12).max(128),
      ADMIN_NAME: z.string().min(1).default("Administrator"),
    })
    .parse(process.env);
  if (await db.user.count())
    throw Error(
      "An administrator already exists. Use admin:reset for recovery.",
    );
  const password = await hashPassword(values.ADMIN_PASSWORD);
  const id = randomBytes(12).toString("hex");
  await db.user.create({
    data: {
      id,
      name: values.ADMIN_NAME,
      email: values.ADMIN_EMAIL.toLowerCase(),
      emailVerified: true,
      role: "admin",
      accounts: {
        create: { accountId: id, providerId: "credential", password },
      },
    },
  });
  console.log(
    "Administrator created. No public registration endpoint is enabled.",
  );
}
main()
  .catch(() => {
    console.error(
      "Bootstrap failed. Verify ADMIN_EMAIL, ADMIN_PASSWORD (12–128 characters), MongoDB configuration, and that no administrator exists.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

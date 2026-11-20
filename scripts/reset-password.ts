import "./env";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
const db = new PrismaClient();
async function main() {
  const b = z
    .object({
      ADMIN_EMAIL: z.email(),
      ADMIN_PASSWORD: z.string().min(12).max(128),
    })
    .parse(process.env);
  const user = await db.user.findUniqueOrThrow({
    where: { email: b.ADMIN_EMAIL.toLowerCase() },
  });
  const password = await hashPassword(b.ADMIN_PASSWORD);
  await db.$transaction([
    db.account.updateMany({
      where: { userId: user.id, providerId: "credential" },
      data: { password },
    }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);
  console.log("Password replaced and all sessions revoked.");
}
main()
  .catch(() => {
    console.error(
      "Recovery failed. Check server-side configuration and the existing administrator email.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

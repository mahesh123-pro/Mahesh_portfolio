import "./env";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  await db.siteState.upsert({
    where: { key: "main" },
    create: { key: "main" },
    update: {},
  });
  await db.$runCommandRaw({
    collMod: "RateBucket",
    index: { name: "RateBucket_expiresAt_idx", expireAfterSeconds: 0 },
  });
  console.log("Site state and rate-limit TTL initialized.");
}
main().finally(() => db.$disconnect());

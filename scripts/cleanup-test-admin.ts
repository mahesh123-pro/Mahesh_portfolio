import "./env";
import { PrismaClient } from "@prisma/client";
import { readFile, unlink } from "node:fs/promises";
const db = new PrismaClient();
async function main() {
  if (!process.env.DATABASE_URL?.includes("127.0.0.1"))
    throw Error("Only local test accounts can be cleaned up.");
  const qa = JSON.parse(await readFile(".local/test-admin.json", "utf8"));
  const user = await db.user.findUnique({ where: { id: qa.id } });
  if (!user || user.email !== qa.email || !user.email.endsWith("@example.test"))
    throw Error("QA identity check failed.");
  await db.user.delete({ where: { id: user.id } });
  await unlink(".local/test-admin.json");
  console.log(
    "QA administrator and sessions removed. Bootstrap your own administrator now.",
  );
}
main().finally(() => db.$disconnect());

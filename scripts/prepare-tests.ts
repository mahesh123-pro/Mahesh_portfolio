import "./env";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  if (!process.env.DATABASE_URL?.includes("127.0.0.1"))
    throw Error("Test preparation only supports a local database.");
  await db.rateBucket.deleteMany();
  const leftovers = await db.contentEntry.findMany({
    where: { slug: { startsWith: "qa-" } },
    select: { id: true },
    take: 1000,
  });
  for (const row of leftovers) {
    await db.contentRevision.deleteMany({ where: { entryId: row.id } });
    await db.contentEntry.delete({ where: { id: row.id } });
  }
  console.log("Local integration-test state prepared.");
}
main().finally(() => db.$disconnect());

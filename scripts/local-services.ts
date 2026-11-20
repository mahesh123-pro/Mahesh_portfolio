import { MongoMemoryReplSet } from "mongodb-memory-server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
// Local-only S3-compatible emulator. It never binds to a public interface.
// @ts-expect-error s3rver has no bundled TypeScript declarations
import S3rver from "s3rver";
async function main() {
  if (process.env.NODE_ENV === "production")
    throw Error("Local services must not run in production.");
  await mkdir(".local/mongo", { recursive: true });
  await mkdir(".local/storage", { recursive: true });
  const mongo = await MongoMemoryReplSet.create({
    instanceOpts: [{ port: 27017, dbPath: path.resolve(".local/mongo") }],
    replSet: {
      name: "rs0",
      count: 1,
      storageEngine: "wiredTiger",
      ip: "127.0.0.1",
    },
  });
  const storage = new S3rver({
    port: 4569,
    address: "127.0.0.1",
    silent: true,
    directory: path.resolve(".local/storage"),
    configureBuckets: [{ name: "portfolio", configs: [] }],
  });
  await storage.run();
  if (!existsSync(".env"))
    await writeFile(
      ".env",
      `DATABASE_URL="${mongo.getUri("orbital")}"\nBETTER_AUTH_URL="http://localhost:3000"\nSITE_URL="http://localhost:3000"\nBETTER_AUTH_SECRET="${randomBytes(48).toString("base64url")}"\nS3_ENDPOINT="http://127.0.0.1:4569"\nS3_REGION="us-east-1"\nS3_BUCKET="portfolio"\nS3_ACCESS_KEY_ID="S3RVER"\nS3_SECRET_ACCESS_KEY="S3RVER"\nS3_FORCE_PATH_STYLE="true"\n`,
      { mode: 0o600 },
    );
  else {
    const env = await readFile(".env", "utf8");
    if (!env.includes("127.0.0.1"))
      console.log(
        "Existing .env preserved. Local services do not change your configured external database.",
      );
  }
  console.log(
    "Local MongoDB replica set: 127.0.0.1:27017; local object storage: 127.0.0.1:4569. Data persists in .local. Keep this process running.",
  );
  const shutdown = async () => {
    await storage.close();
    await mongo.stop({ doCleanup: false });
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
main().catch((e) => {
  console.error(
    e instanceof Error ? e.message : "Local service startup failed.",
  );
  process.exitCode = 1;
});

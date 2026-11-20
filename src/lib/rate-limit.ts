import { createHash } from "node:crypto";
import { db } from "./db";
import { HttpError } from "./http";
export async function consume(key: string, max: number, windowSeconds: number) {
  const epoch = Math.floor(Date.now() / (windowSeconds * 1000));
  const id = createHash("sha256").update(`${key}:${epoch}`).digest("hex");
  const expiresAt = new Date((epoch + 2) * windowSeconds * 1000);
  // Native Mongo upsert avoids read-then-write races across serverless instances.
  const result = await db.$runCommandRaw({
    findAndModify: "RateBucket",
    query: { _id: id },
    update: {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: { $date: expiresAt.toISOString() } },
    },
    upsert: true,
    new: true,
  });
  return Number((result.value as { count?: number })?.count ?? max + 1) <= max;
}
export function clientKey(request: Request) {
  const header = process.env.TRUSTED_IP_HEADER;
  return header
    ? request.headers.get(header)?.slice(0, 100) || "unknown"
    : "shared";
}
export async function limit(
  request: Request,
  scope: string,
  max: number,
  seconds: number,
) {
  if (!(await consume(`${scope}:${clientKey(request)}`, max, seconds)))
    throw new HttpError(429, "Too many attempts. Please try again later.");
}

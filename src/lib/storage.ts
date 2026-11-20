import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { HttpError } from "./http";
import { readFile } from "node:fs/promises";
import path from "node:path";
export function storage() {
  if (
    !process.env.S3_BUCKET ||
    !process.env.S3_ACCESS_KEY_ID ||
    !process.env.S3_SECRET_ACCESS_KEY
  )
    throw new HttpError(503, "Object storage is not configured.");
  return new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
  });
}
export async function putObject(key: string, body: Buffer, mime: string) {
  await storage().send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: mime,
      ServerSideEncryption: process.env.S3_ENDPOINT ? undefined : "AES256",
    }),
  );
}
export async function deleteObject(key: string) {
  // Bundled owner-provided files are removed from the next deployment, not via S3.
  if (key.startsWith("bundled-resume:")) return;
  await storage().send(
    new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }),
  );
}
export async function objectResponse(
  asset: { key: string; filename: string; mime: string },
  download = false,
) {
  if (
    asset.key === "bundled-resume:cloud-engineer-v1.pdf" &&
    asset.mime === "application/pdf"
  ) {
    const body = await readFile(
      path.join(process.cwd(), "src/content/resume/cloud-engineer-v1.pdf"),
    );
    return new Response(body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(body.length),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(asset.filename)}`,
      },
    });
  }
  const result = await storage().send(
    new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: asset.key }),
  );
  if (!result.Body) throw new HttpError(404, "File unavailable.");
  return new Response(result.Body.transformToWebStream() as ReadableStream, {
    headers: {
      "Content-Type": asset.mime,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Disposition": `${download || !asset.mime.startsWith("image/") ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(asset.filename)}`,
    },
  });
}

import sharp from "sharp";
import { HttpError } from "./http";
export const MAX_UPLOAD = 4 * 1024 * 1024;
export async function validateUpload(bytes: Buffer, mime: string) {
  if (bytes.length === 0 || bytes.length > MAX_UPLOAD)
    throw new HttpError(400, "Files must be between 1 byte and 4 MB.");
  if (["image/jpeg", "image/png", "image/webp"].includes(mime)) {
    try {
      const image = sharp(bytes, { limitInputPixels: 24000000 });
      const metadata = await image.metadata();
      if (!["jpeg", "png", "webp"].includes(metadata.format || ""))
        throw Error();
      const output = await image
        .rotate()
        .resize({
          width: 2400,
          height: 2400,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer({ resolveWithObject: true });
      return {
        bytes: output.data,
        mime: "image/webp",
        width: output.info.width,
        height: output.info.height,
        ext: "webp",
      };
    } catch {
      throw new HttpError(400, "Invalid or oversized image.");
    }
  }
  if (
    mime === "application/pdf" &&
    bytes.subarray(0, 5).toString() === "%PDF-" &&
    bytes.subarray(-1024).includes(Buffer.from("%%EOF"))
  )
    return { bytes, mime, ext: "pdf", width: undefined, height: undefined };
  if (
    mime === "model/gltf-binary" &&
    bytes.length >= 20 &&
    bytes.subarray(0, 4).toString() === "glTF" &&
    bytes.readUInt32LE(4) === 2 &&
    bytes.readUInt32LE(8) === bytes.length
  )
    return { bytes, mime, ext: "glb", width: undefined, height: undefined };
  throw new HttpError(400, "Upload a valid JPEG, PNG, WebP, PDF or GLB file.");
}

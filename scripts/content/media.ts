// Media preparation (research.md R10): measure, hash and (in cloud) upload originals to S3.
// Locally (no MEDIA_BUCKET) files are served from content/media/ by /local-media and the storage
// key is the content key itself.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { imageSize } from "image-size";
import type { MediaEntry } from "./schemas";

export type PreparedMedia = MediaEntry & { storageKey: string; width: number; height: number };

const CONTENT_TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml" };

export async function prepareMedia(entries: MediaEntry[], mediaRoots: string[]): Promise<PreparedMedia[]> {
  const bucket = process.env.MEDIA_BUCKET;
  const s3 = bucket ? new S3Client({ region: process.env.AWS_REGION }) : undefined;
  const out: PreparedMedia[] = [];
  for (const m of entries) {
    const root = mediaRoots.findLast((r) => existsSync(path.join(r, m.key)));
    if (!root) throw new Error(`media file not found: ${m.key}`);
    const buf = readFileSync(path.join(root, m.key));
    const { width, height } = imageSize(buf);
    if (!width || !height) throw new Error(`cannot read dimensions of ${m.key}`);
    const ext = path.extname(m.key).toLowerCase();
    let storageKey = m.key;
    if (s3 && bucket) {
      storageKey = `${createHash("sha256").update(buf).digest("hex")}${ext}`;
      const exists = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: storageKey })).then(() => true, () => false);
      if (!exists)
        await s3.send(new PutObjectCommand({ Bucket: bucket, Key: storageKey, Body: buf, ContentType: CONTENT_TYPES[ext] ?? "application/octet-stream", CacheControl: "public, max-age=31536000, immutable" }));
    }
    out.push({ ...m, storageKey, width, height });
  }
  return out;
}

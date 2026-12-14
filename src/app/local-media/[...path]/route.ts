// Development only: serves media originals from content/media (and fixture sets). In production
// media comes from S3/CloudFront and this route returns 404 (research.md R10).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif" };

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_LOCAL_MEDIA !== "1") return new Response("Not found", { status: 404 });
  const rel = (await params).path.join("/");
  if (rel.includes("..")) return new Response("Not found", { status: 404 });
  const roots = [path.join(process.cwd(), "content", "media")];
  const fx = path.join(process.cwd(), "content", "fixtures");
  if (existsSync(fx)) for (const set of readdirSync(fx)) roots.push(path.join(fx, set, "media"));
  for (const root of roots.reverse()) {
    const file = path.join(root, rel);
    if (file.startsWith(root) && existsSync(file)) {
      return new Response(readFileSync(file), { headers: { "Content-Type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream", "Cache-Control": "public, max-age=3600" } });
    }
  }
  return new Response("Not found", { status: 404 });
}

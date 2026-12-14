/** Public URL of a stored media object (S3/CloudFront in cloud, /local-media in development). */
export function mediaUrl(storageKey: string): string {
  const base = (process.env.MEDIA_BASE_URL ?? "/local-media").replace(/\/$/, "");
  return `${base}/${storageKey.split("/").map(encodeURIComponent).join("/")}`;
}

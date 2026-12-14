import { mediaLookup } from "@/db/queries/shared";
import { renderMarkdown } from "@/lib/content/markdown";

/** Renders restricted, sanitised Markdown (src/lib/content/markdown.ts) with prose styles. */
export async function Prose({ source, className = "" }: { source: string; className?: string }) {
  const html = await renderMarkdown(source, await mediaLookup());
  return <div className={`prose ${className}`.trim()} dangerouslySetInnerHTML={{ __html: html }} />;
}

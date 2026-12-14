// Restricted Markdown → sanitised HTML (data-model.md "restricted Markdown"). Allowed: h2–h4,
// paragraphs, lists, links, GFM tables, blockquote (rendered as a pull quote), images by
// `media:<key>` reference with caption. Raw HTML is rejected by validateMarkdown().
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import type { Root as MdRoot } from "mdast";
import type { Element, Root as HastRoot } from "hast";

export type MediaLookup = (key: string) => { src: string; alt: string; width: number; height: number; caption?: string | null } | undefined;

const ALLOWED_MD = new Set([
  "root", "paragraph", "text", "heading", "list", "listItem", "link", "strong", "emphasis", "inlineCode",
  "blockquote", "table", "tableRow", "tableCell", "image", "break", "thematicBreak", "delete",
]);

/** Returns a list of problems; empty means the Markdown uses only allowed constructs. */
export function validateMarkdown(source: string): string[] {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(source) as MdRoot;
  const problems: string[] = [];
  const walk = (node: { type: string; depth?: number; url?: string; children?: unknown[] }) => {
    if (!ALLOWED_MD.has(node.type)) problems.push(node.type === "html" ? "raw HTML is not allowed" : `"${node.type}" is not allowed`);
    if (node.type === "heading" && (node.depth! < 2 || node.depth! > 4)) problems.push(`heading level ${node.depth} (use ## to ####)`);
    if (node.type === "image" && !node.url?.startsWith("media:")) problems.push(`image "${node.url}" must reference media:<key>`);
    (node.children as (typeof node)[] | undefined)?.forEach(walk);
  };
  walk(tree as never);
  return [...new Set(problems)];
}

/** Collects media keys referenced by ![alt](media:key) images. */
export function mediaKeysIn(source: string): string[] {
  return [...source.matchAll(/!\[[^\]]*\]\(media:([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((m) => m[1]!);
}

const sanitizeSchema: SanitizeSchema = {
  ...defaultSchema,
  tagNames: ["h2", "h3", "h4", "p", "ul", "ol", "li", "a", "strong", "em", "code", "blockquote", "table", "thead", "tbody", "tr", "th", "td", "img", "figure", "figcaption", "br", "hr", "del"],
  attributes: {
    a: ["href"],
    img: ["src", "alt", "width", "height", "loading", "decoding"],
    blockquote: [["className", "pullquote"]],
    figure: [["className", "prose-figure"]],
    th: ["align"],
    td: ["align"],
  },
  protocols: { href: ["http", "https", "mailto", "tel"], src: ["http", "https"] },
};

function rehypeMediaFigures(lookup: MediaLookup) {
  return (tree: HastRoot) => {
    const visit = (parent: HastRoot | Element) => {
      parent.children.forEach((child, i) => {
        if (child.type !== "element") return;
        // A paragraph holding only one image becomes a figure with caption.
        if (child.tagName === "p" && child.children.length === 1) {
          const only = child.children[0];
          if (only?.type === "element" && only.tagName === "img") {
            const src = String(only.properties?.src ?? "");
            const m = src.startsWith("media:") ? lookup(src.slice(6)) : undefined;
            if (!m) {
              parent.children.splice(i, 1, { type: "text", value: "" });
              return;
            }
            const title = only.properties?.title ? String(only.properties.title) : undefined;
            const caption = title ?? m.caption ?? undefined;
            const fig: Element = {
              type: "element",
              tagName: "figure",
              properties: { className: ["prose-figure"] },
              children: [
                { type: "element", tagName: "img", properties: { src: m.src, alt: m.alt, width: m.width, height: m.height, loading: "lazy", decoding: "async" }, children: [] },
                ...(caption ? [{ type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: caption }] } as Element] : []),
              ],
            };
            parent.children.splice(i, 1, fig);
            return;
          }
        }
        if (child.tagName === "blockquote") child.properties = { ...child.properties, className: ["pullquote"] };
        visit(child);
      });
    };
    visit(tree);
  };
}

export async function renderMarkdown(source: string, lookup: MediaLookup = () => undefined): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype) // raw HTML is dropped (allowDangerousHtml is off)
    .use(rehypeMediaFigures, lookup)
    .use(rehypeSanitize, sanitizeSchema)
    .use(rehypeStringify)
    .process(source);
  return String(file);
}

/** Plain text for reading-time and excerpts. */
export function markdownToText(source: string): string {
  return source
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

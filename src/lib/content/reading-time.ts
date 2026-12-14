import { markdownToText } from "./markdown";

export const WORDS_PER_MINUTE = 200;

/** Minutes to read a Markdown body at ~200 wpm, minimum 1 (FR-017). */
export function readingTime(markdown: string): number {
  const words = markdownToText(markdown).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

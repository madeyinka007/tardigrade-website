import "../../scripts/env";
import { expect, type Page, type TestInfo } from "@playwright/test";
import { Client } from "pg";

/** Distinct client IP per test so the 5-per-10-minutes rate limit does not couple tests. */
export async function uniqueIp(page: Page, info: TestInfo) {
  const n = (info.workerIndex * 1000 + info.repeatEachIndex * 100 + Math.floor(Math.random() * 99)) % 250;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${info.parallelIndex % 250}.${n}.${Math.floor(Math.random() * 250)}` });
}

export async function sql<T = Record<string, unknown>>(query: string, params: unknown[] = []): Promise<T[]> {
  const c = new Client({ connectionString: process.env.DATABASE_URL_MIGRATOR });
  await c.connect();
  try {
    return (await c.query(query, params)).rows as T[];
  } finally {
    await c.end();
  }
}

export const mailpitEnabled = () => (process.env.MAIL_TRANSPORT ?? "").startsWith("smtp://");

export async function mailFor(email: string): Promise<{ Subject: string; ReplyTo: { Address: string }[]; Text: string } | undefined> {
  for (let i = 0; i < 20; i++) {
    const res = await fetch("http://localhost:8025/api/v1/messages?limit=200");
    const json = (await res.json()) as { messages: { ID: string; ReplyTo: { Address: string }[] }[] };
    const hit = json.messages?.find((m) => m.ReplyTo?.some((r) => r.Address === email));
    if (hit) return (await fetch(`http://localhost:8025/api/v1/message/${hit.ID}`)).json();
    await new Promise((r) => setTimeout(r, 250));
  }
  return undefined;
}

export const NON_HOME_ROUTES = [
  "/about", "/services", "/services/hvac-solutions", "/projects", "/projects/category/hvac",
  "/projects/fixture-complete-project", "/blog", "/blog/page/2", "/blog/category/engineering-maintenance",
  "/blog/fixture-article-03", "/contact", "/privacy-policy",
];

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

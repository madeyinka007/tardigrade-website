// Reads content/ (and optional fixture sets) into a typed bundle, collecting every problem with its
// file so content:validate can report them all at once.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import YAML from "yaml";
import type { z } from "zod";
import {
  articleSchema, categoryListSchema, clientListSchema, companySchema, homeSchema, mediaListSchema,
  pageSchema, projectSchema, serviceSchema, testimonialListSchema,
  type ArticleFile, type ClientEntry, type CompanyFile, type HomeFile, type MediaEntry, type PageFile,
  type ProjectFile, type ServiceFile, type TestimonialEntry,
} from "./schemas";

export type Problem = { file: string; message: string };
export type WithBody<T> = T & { slug: string; body: string; file: string };
export type ProjectWithSections = WithBody<ProjectFile> & { overview?: string; scope?: string; execution?: string };

export type ContentBundle = {
  company?: CompanyFile;
  home?: HomeFile;
  serviceCategories: { title: string; slug: string }[];
  articleCategories: { title: string; slug: string }[];
  services: WithBody<ServiceFile>[];
  clients: ClientEntry[];
  testimonials: TestimonialEntry[];
  projects: ProjectWithSections[];
  articles: WithBody<ArticleFile>[];
  pages: WithBody<PageFile>[];
  media: MediaEntry[];
  mediaRoots: string[];
};

function fmt(issues: z.core.$ZodIssue[]): string[] {
  return issues.map((i) => `${i.path.length ? i.path.join(".") + ": " : ""}${i.message}`);
}

/** Splits a project body on "# Overview", "# Scope", "# Execution" sections. */
export function splitProjectSections(body: string): { overview?: string; scope?: string; execution?: string; rest: string } {
  const out: Record<string, string> = {};
  let current = "rest";
  const buf: Record<string, string[]> = { rest: [] };
  for (const line of body.split("\n")) {
    const m = line.match(/^#\s+(Overview|Scope|Execution)\s*$/i);
    if (m) {
      current = m[1]!.toLowerCase();
      buf[current] = [];
      continue;
    }
    buf[current]!.push(line);
  }
  for (const [k, v] of Object.entries(buf)) {
    const t = v.join("\n").trim();
    if (t) out[k] = t;
  }
  return { overview: out.overview, scope: out.scope, execution: out.execution, rest: out.rest ?? "" };
}

function datesToIso(v: unknown): unknown {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (Array.isArray(v)) return v.map(datesToIso);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, datesToIso(x)]));
  return v;
}

export function loadContent(roots: string[]): { bundle: ContentBundle; problems: Problem[] } {
  const problems: Problem[] = [];
  const bundle: ContentBundle = {
    serviceCategories: [], articleCategories: [], services: [], clients: [], testimonials: [], projects: [], articles: [], pages: [], media: [],
    mediaRoots: roots.map((r) => path.join(r, "media")),
  };

  const parse = <S extends z.ZodType>(schema: S, data: unknown, file: string): z.infer<S> | undefined => {
    const r = schema.safeParse(data);
    if (!r.success) {
      fmt(r.error.issues).forEach((message) => problems.push({ file, message }));
      return undefined;
    }
    return r.data;
  };
  const readYaml = (file: string): unknown => {
    try {
      return YAML.parse(readFileSync(file, "utf8"));
    } catch (e) {
      problems.push({ file, message: `YAML error: ${(e as Error).message}` });
      return undefined;
    }
  };
  // Later roots (fixtures) replace earlier entries with the same slug/key.
  const upsert = <T extends { slug?: string; key?: string }>(list: T[], item: T) => {
    const id = item.slug ?? item.key;
    const i = list.findIndex((x) => (x.slug ?? x.key) === id);
    if (i >= 0) list[i] = item;
    else list.push(item);
  };
  const markdownDir = <S extends z.ZodType>(root: string, dir: string, schema: S, cb: (data: z.infer<S>, slug: string, body: string, file: string) => void) => {
    const full = path.join(root, dir);
    if (!existsSync(full)) return;
    for (const name of readdirSync(full).filter((n) => n.endsWith(".md")).sort()) {
      const file = path.join(full, name);
      const slug = name.replace(/\.md$/, "");
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.push({ file, message: "file name must be a lower-case hyphenated slug" });
      let parsed;
      try {
        parsed = matter(readFileSync(file, "utf8"));
      } catch (e) {
        problems.push({ file, message: `front-matter error: ${(e as Error).message}` });
        continue;
      }
      // gray-matter parses YAML dates into Date objects; schemas expect ISO strings.
      const data = datesToIso(parsed.data);
      const d = parse(schema, data, file);
      if (d) cb(d, slug, parsed.content.trim(), file);
    }
  };

  for (const root of roots) {
    const f = (n: string) => path.join(root, n);
    if (existsSync(f("company.yaml"))) bundle.company = parse(companySchema, readYaml(f("company.yaml")), f("company.yaml")) ?? bundle.company;
    if (existsSync(f("home.yaml"))) bundle.home = parse(homeSchema, readYaml(f("home.yaml")), f("home.yaml")) ?? bundle.home;
    if (existsSync(f("service-categories.yaml")))
      (parse(categoryListSchema, readYaml(f("service-categories.yaml")), f("service-categories.yaml")) ?? []).forEach((c) => upsert(bundle.serviceCategories, c));
    if (existsSync(f("article-categories.yaml")))
      (parse(categoryListSchema, readYaml(f("article-categories.yaml")), f("article-categories.yaml")) ?? []).forEach((c) => upsert(bundle.articleCategories, c));
    if (existsSync(f("clients.yaml"))) (parse(clientListSchema, readYaml(f("clients.yaml")) ?? [], f("clients.yaml")) ?? []).forEach((c) => upsert(bundle.clients, c));
    if (existsSync(f("testimonials.yaml")))
      (parse(testimonialListSchema, readYaml(f("testimonials.yaml")) ?? [], f("testimonials.yaml")) ?? []).forEach((t) => upsert(bundle.testimonials, t));
    if (existsSync(f("media.yaml"))) (parse(mediaListSchema, readYaml(f("media.yaml")) ?? [], f("media.yaml")) ?? []).forEach((m) => upsert(bundle.media as never[], m as never));
    markdownDir(root, "services", serviceSchema, (d, slug, body, file) => upsert(bundle.services, { ...d, slug, body, file }));
    markdownDir(root, "projects", projectSchema, (d, slug, body, file) => {
      const { overview, scope, execution, rest } = splitProjectSections(body);
      if (rest) problems.push({ file, message: 'text outside "# Overview", "# Scope" or "# Execution" sections' });
      upsert(bundle.projects, { ...d, slug, body, file, overview, scope, execution });
    });
    markdownDir(root, "articles", articleSchema, (d, slug, body, file) => upsert(bundle.articles, { ...d, slug, body, file }));
    markdownDir(root, "pages", pageSchema, (d, slug, body, file) => upsert(bundle.pages, { ...d, slug, body, file }));
  }
  if (!bundle.company) problems.push({ file: "content/company.yaml", message: "missing or invalid" });
  if (!bundle.home) problems.push({ file: "content/home.yaml", message: "missing or invalid" });
  return { bundle, problems };
}

/** content/ plus the requested fixture sets ("all" → every folder in content/fixtures). */
export function contentRoots(fixtures?: string): string[] {
  const roots = ["content"];
  if (!fixtures) return roots;
  const base = path.join("content", "fixtures");
  const sets = fixtures === "all" ? readdirSync(base).filter((n) => !n.startsWith(".")).sort() : fixtures.split(",");
  return [...roots, ...sets.map((s) => path.join(base, s))];
}

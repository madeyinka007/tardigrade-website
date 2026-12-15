// Cross-file rules from contracts/content-release.md "content:validate (blocking rules)".
import { existsSync } from "node:fs";
import path from "node:path";
import { mediaKeysIn, validateMarkdown } from "../../src/lib/content/markdown";
import type { ContentBundle, Problem } from "./load";
import { SERVICE_SLUGS } from "./schemas";

export type RuleOptions = { strict?: boolean };

export function checkRules(b: ContentBundle, opts: RuleOptions = {}): { errors: Problem[]; warnings: Problem[] } {
  const errors: Problem[] = [];
  const warnings: Problem[] = [];
  const launch = (p: Problem) => (opts.strict ? errors : warnings).push(p);

  const dupes = (items: { slug: string }[], file: string) => {
    const seen = new Set<string>();
    for (const i of items) {
      if (seen.has(i.slug)) errors.push({ file, message: `duplicate slug "${i.slug}"` });
      seen.add(i.slug);
    }
  };
  dupes(b.serviceCategories, "content/service-categories.yaml");
  dupes(b.articleCategories, "content/article-categories.yaml");
  dupes(b.clients, "content/clients.yaml");

  const mediaKeys = new Set(b.media.map((m) => m.key));
  for (const m of b.media) {
    if (!b.mediaRoots.some((r) => existsSync(path.join(r, m.key)))) errors.push({ file: "content/media.yaml", message: `media file "${m.key}" not found in content/media/` });
  }
  const needMedia = (key: string | undefined, file: string, what: string) => {
    if (key && !mediaKeys.has(key)) errors.push({ file, message: `${what} "${key}" is not listed in media.yaml` });
  };
  const checkMd = (src: string | undefined, file: string) => {
    if (!src) return;
    validateMarkdown(src).forEach((message) => errors.push({ file, message }));
    mediaKeysIn(src).forEach((k) => needMedia(k, file, "image"));
  };

  // Services: exactly the seven spec 004 slugs, categories resolve, 1:1 category, unique icon.
  const serviceCats = new Set(b.serviceCategories.map((c) => c.slug));
  const svcSlugs = b.services.map((s) => s.slug).sort();
  if (JSON.stringify(svcSlugs) !== JSON.stringify([...SERVICE_SLUGS].sort()))
    errors.push({ file: "content/services/", message: `services must be exactly ${SERVICE_SLUGS.join(", ")} (found ${svcSlugs.join(", ") || "none"})` });
  const usedCats = new Set<string>();
  const usedIcons = new Set<string>();
  for (const s of b.services) {
    if (usedIcons.has(s.icon)) errors.push({ file: s.file, message: `icon "${s.icon}" is already used by another service` });
    usedIcons.add(s.icon);
    if (s.copyStatus === "pending-signoff") launch({ file: s.file, message: "wording is pending company sign-off (copyStatus: pending-signoff; spec 004 research.md R8)" });
    if (!serviceCats.has(s.category)) errors.push({ file: s.file, message: `unknown category "${s.category}"` });
    if (usedCats.has(s.category)) errors.push({ file: s.file, message: `category "${s.category}" is already used by another service` });
    usedCats.add(s.category);
    needMedia(s.featuredMedia, s.file, "featuredMedia");
    if (!s.featuredMedia && s.status === "published") launch({ file: s.file, message: "featuredMedia is required before launch (data-model.md services.featured_media_id)" });
    checkMd(s.body, s.file);
  }

  const clientSlugs = new Set(b.clients.map((c) => c.slug));
  // Spec 007 testimonials (data-model.md Testimonial.sample, Testimonial.approvedBy,
  // Testimonial.approvedAt, Testimonial.client, Testimonial.photo, Testimonial.photoApproved,
  // Testimonial.personName): real ones need a written approval and an approved client name;
  // samples are generic, unapproved and block launch.
  dupes(b.testimonials, "content/testimonials.yaml");
  for (const tm of b.testimonials) {
    const file = "content/testimonials.yaml";
    const id = `testimonial "${tm.slug}"`;
    if (tm.sample) {
      const bad = [tm.client && "a client", tm.photo && "a photo", tm.approvedBy && "approvedBy", tm.approvedAt && "approvedAt"].filter(Boolean);
      if (bad.length) errors.push({ file, message: `sample ${id} must not have ${bad.join(", ")}` });
      if (!/^Sample\b/.test(tm.personName)) errors.push({ file, message: `sample ${id} personName must start with "Sample"` });
      launch({ file, message: `sample ${id} must be replaced before launch (spec 007 research.md R5)` });
    } else if (!tm.approvedBy || !tm.approvedAt) {
      errors.push({ file, message: `${id} needs approvedBy and approvedAt (the client's written approval)` });
    }
    if (tm.client) {
      const c = b.clients.find((x) => x.slug === tm.client);
      if (!c) errors.push({ file, message: `${id}: unknown client "${tm.client}" (not in clients.yaml)` });
      else if (!c.nameApproved) errors.push({ file, message: `${id}: client "${tm.client}" name is not approved for display` });
    }
    if (tm.photoApproved && !tm.photo) errors.push({ file, message: `${id}: photoApproved requires photo` });
    needMedia(tm.photo, file, `${id} photo`);
  }

  for (const c of b.clients) needMedia(c.logo, "content/clients.yaml", `logo for ${c.slug}`);

  let featured = 0;
  for (const p of b.projects) {
    for (const c of p.categories) if (!serviceCats.has(c)) errors.push({ file: p.file, message: `unknown category "${c}"` });
    if (p.client && !clientSlugs.has(p.client)) errors.push({ file: p.file, message: `unknown client "${p.client}"` });
    needMedia(p.featuredMedia, p.file, "featuredMedia");
    p.gallery?.forEach((g) => needMedia(g.media, p.file, "gallery image"));
    if (p.status === "published" && !p.sourceNote) launch({ file: p.file, message: "sourceNote is required for published projects (constitution I)" });
    if (p.status === "published" && p.featuredOnHome) featured++;
    [p.overview, p.scope, p.execution].forEach((md) => checkMd(md, p.file));
  }
  if (featured > 6) errors.push({ file: "content/projects/", message: `${featured} published projects have featuredOnHome; the maximum is 6` });

  const articleCats = new Set(b.articleCategories.map((c) => c.slug));
  const articleSlugs = new Set(b.articles.map((a) => a.slug));
  for (const a of b.articles) {
    if (!articleCats.has(a.category)) errors.push({ file: a.file, message: `unknown category "${a.category}"` });
    a.relatedArticles?.forEach((r) => {
      if (!articleSlugs.has(r)) errors.push({ file: a.file, message: `unknown related article "${r}"` });
      if (r === a.slug) errors.push({ file: a.file, message: "an article cannot be related to itself" });
    });
    needMedia(a.featuredMedia, a.file, "featuredMedia");
    if (!a.featuredMedia && a.status === "published") launch({ file: a.file, message: "featuredMedia is required before launch (data-model.md articles.featured_media_id)" });
    checkMd(a.body, a.file);
  }
  for (const p of b.pages) checkMd(p.body, p.file);

  b.home?.heroSlides.forEach((s, i) => {
    needMedia(s.mediaKey, "content/home.yaml", `heroSlides[${i}].mediaKey`);
    if (!s.mediaKey) launch({ file: "content/home.yaml", message: `heroSlides[${i}] needs a photograph before launch` });
  });
  checkMd(b.home?.introBody, "content/home.yaml");
  // Spec 006: commitment icons are unique; drafted wording is a launch blocker until signed off.
  const commitIcons = new Set<string>();
  for (const c of b.home?.commitments ?? []) {
    if (commitIcons.has(c.icon)) errors.push({ file: "content/home.yaml", message: `commitment icon "${c.icon}" is used more than once` });
    commitIcons.add(c.icon);
  }
  if (b.home?.commitmentsCopyStatus === "pending-signoff")
    launch({ file: "content/home.yaml", message: "commitments wording is pending company sign-off (commitmentsCopyStatus: pending-signoff; spec 006 research.md R5)" });
  checkMd(b.company?.description, "content/company.yaml");
  if (!b.pages.some((p) => p.slug === "privacy-policy" && p.status === "published"))
    launch({ file: "content/pages/privacy-policy.md", message: "a published Privacy Policy is required before launch" });

  return { errors, warnings };
}

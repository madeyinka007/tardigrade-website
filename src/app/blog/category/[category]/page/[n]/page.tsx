import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogListing } from "@/components/blog/BlogListing";
import { listArticles, populatedArticleCategories } from "@/db/queries/articles";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  const out: { category: string; n: string }[] = [];
  for (const c of await populatedArticleCategories()) {
    const { pages } = await listArticles(1, c.slug);
    for (let n = 2; n <= pages; n++) out.push({ category: c.slug, n: String(n) });
  }
  return out;
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; n: string }> }): Promise<Metadata> {
  const { category, n } = await params;
  return buildMetadata({ title: `Articles, Page ${n}`, description: `Articles from Tardigrade Integrated Technology, page ${n}.`, path: `/blog/category/${category}/page/${n}` });
}

export default async function BlogCategoryPaged({ params }: { params: Promise<{ category: string; n: string }> }) {
  const { category, n } = await params;
  const c = (await populatedArticleCategories()).find((x) => x.slug === category);
  if (!c || Number(n) < 2) notFound();
  return <BlogListing page={Number(n)} category={c} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogListing } from "@/components/blog/BlogListing";
import { populatedArticleCategories } from "@/db/queries/articles";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await populatedArticleCategories()).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const c = (await populatedArticleCategories()).find((x) => x.slug === category);
  if (!c) return {};
  return buildMetadata({ title: `${c.title} Articles`, description: `${c.title} articles from Tardigrade Integrated Technology.`, path: `/blog/category/${c.slug}` });
}

export default async function BlogCategory({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const c = (await populatedArticleCategories()).find((x) => x.slug === category);
  if (!c) notFound();
  return <BlogListing page={1} category={c} />;
}

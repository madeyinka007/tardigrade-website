import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogListing } from "@/components/blog/BlogListing";
import { listArticles } from "@/db/queries/articles";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { pages } = await listArticles(1);
  return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params;
  return buildMetadata({ title: `Engineering Insights, Page ${n}`, description: `Articles from Tardigrade Integrated Technology, page ${n}.`, path: `/blog/page/${n}` });
}

export default async function BlogPaged({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  if (!Number.isInteger(n) || n < 2) notFound();
  return <BlogListing page={n} />;
}

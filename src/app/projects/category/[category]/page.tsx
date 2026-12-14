import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectListing } from "@/components/projects/ProjectListing";
import { listProjects, populatedCategories } from "@/db/queries/projects";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await populatedCategories()).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const c = (await populatedCategories()).find((x) => x.slug === category);
  if (!c) return {};
  return buildMetadata({ title: `${c.title} Projects`, description: `${c.title} engineering projects delivered by Tardigrade Integrated Technology in Nigeria.`, path: `/projects/category/${c.slug}` });
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const categories = await populatedCategories();
  const current = categories.find((c) => c.slug === category);
  if (!current) notFound();
  return <ProjectListing projects={await listProjects(category)} categories={categories} current={current} />;
}

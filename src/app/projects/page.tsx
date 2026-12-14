import { ProjectListing } from "@/components/projects/ProjectListing";
import { listProjects, populatedCategories } from "@/db/queries/projects";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Projects",
  description: "Selected HVAC, mechanical and electrical engineering projects delivered by Tardigrade Integrated Technology for commercial, hospitality, industrial and institutional clients.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const [projects, categories] = await Promise.all([listProjects(), populatedCategories()]);
  return <ProjectListing projects={projects} categories={categories} />;
}

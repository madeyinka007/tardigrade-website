import { BlogListing } from "@/components/blog/BlogListing";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Engineering Insights and Perspectives",
  description: "Practical insights on HVAC, mechanical engineering, electrical infrastructure and solar energy from the Tardigrade Integrated Technology team.",
  path: "/blog",
});

export default function BlogPage() {
  return <BlogListing page={1} />;
}

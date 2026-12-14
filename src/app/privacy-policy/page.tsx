import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/shared/Prose";
import { getPage } from "@/db/queries/pages";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How Tardigrade Integrated Technology Limited handles personal data submitted through this website, in line with the Nigeria Data Protection Act 2023.",
  path: "/privacy-policy",
});

export default async function PrivacyPage() {
  const page = await getPage("privacy-policy");
  if (!page) notFound(); // published only after company approval (launch gate)
  return (
    <>
      <PageHero title={page.title} crumbs={[{ name: page.title, path: "/privacy-policy" }]} />
      <section className="section container stack">
        <p className="small muted">Last updated: {formatDate(page.lastUpdated)}</p>
        <Prose source={page.body} />
      </section>
    </>
  );
}

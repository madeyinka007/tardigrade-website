// Shapes of jsonb columns (validated by scripts/content/schemas.ts before they reach the DB).
export type TitledText = { title: string; description: string };
export type Cta = { label: string; href: string };
export type HeroSlide = {
  eyebrow: string;
  headline: string;
  copy: string;
  mediaKey?: string;
  primaryCta: Cta;
  secondaryCta?: Cta; // optional since spec 003; not rendered
};
export type CapabilityGroup = { heading?: string; items: string[] };
export type Faq = { question: string; answer: string };
/** Spec 006: one of the four home commitments; the number is derived from its position. */
export type Commitment = { title: string; description: string; icon: "quality" | "compliance" | "delivery" | "cost-saving" };

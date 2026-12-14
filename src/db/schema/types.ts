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

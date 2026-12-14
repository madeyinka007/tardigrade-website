export function JsonLd({ data }: { data: object }) {
  // JSON-LD must be an inline script; content is our own data, "<" escaped to prevent breakout.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

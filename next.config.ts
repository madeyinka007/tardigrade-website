import type { NextConfig } from "next";
import { categoryRedirects } from "./src/lib/build/category-redirects";

const mediaEnv = process.env.MEDIA_BASE_URL ?? "/local-media";
const mediaBase = mediaEnv.startsWith("http") ? new URL(mediaEnv) : undefined;

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `img-src 'self' data:${mediaBase ? ` ${mediaBase.origin}` : ""}`,
      "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "frame-src https://challenges.cloudflare.com https://www.google.com",
      "connect-src 'self' https://challenges.cloudflare.com",
      "form-action 'self'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

const config: NextConfig = {
  output: "standalone",
  trailingSlash: false,
  poweredByHeader: false,
  typedRoutes: true,
  images: {
    remotePatterns: mediaBase
      ? [{ protocol: mediaBase.protocol.replace(":", "") as "http" | "https", hostname: mediaBase.hostname, port: mediaBase.port, pathname: `${mediaBase.pathname.replace(/\/$/, "")}/**` }]
      : [],
    localPatterns: [{ pathname: "/local-media/**" }, { pathname: "/**" }],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/blog/page/1", destination: "/blog", permanent: true },
      // Spec 004: Solar Energy Systems became Renewable Energy (contracts/service-catalogue.md "Routes").
      { source: "/services/solar-energy-systems", destination: "/services/renewable-energy", permanent: true },
      { source: "/projects/category/solar", destination: "/projects/category/renewable", permanent: true },
      { source: "/blog/category/:category/page/1", destination: "/blog/category/:category", permanent: true },
      ...(await categoryRedirects()),
    ];
  },
};

export default config;

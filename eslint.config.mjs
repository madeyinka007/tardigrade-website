import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  {
    ignores: [
      "node_modules/**", ".next/**", "dist/**", "build/**", "coverage/**", "**/*.min.js",
      "public/ds/**", "playwright-report/**", "test-results/**", ".lighthouseci/**", "next-env.d.ts",
    ],
  },
  ...coreWebVitals,
  ...typescript,
];

export default config;

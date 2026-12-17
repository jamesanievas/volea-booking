import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      ".next-dev/**",
      "node_modules/**",
      "video/**",
      "design-mock/**",
      "test-results/**",
      "playwright-report/**",
      ".agents/**",
      ".claude/**",
      "next-env.d.ts",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // Project intentionally uses images.unoptimized: true to stay on free-tier hosting.
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;

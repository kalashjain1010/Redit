import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  { ignores: [".next/**", "functions/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals"),
  { rules: { "no-console": "off" } },
];

export default config;

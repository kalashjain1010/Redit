import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", "functions/**", "next-env.d.ts"] },
  ...nextVitals,
  { rules: { "no-console": "off" } },
];

export default config;

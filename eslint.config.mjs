import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Lean MongoDB documents are intentionally typed as `any` at the data
      // access boundary (lib/store.ts) and flow into typed React props.
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none" },
      ],
      // Fetching data / hydrating from localStorage inside an effect is the
      // intended client pattern for this app's admin and cart providers.
      "react-hooks/set-state-in-effect": "off",
      // Local product art is rendered with object-contain for consistent sizing.
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "node_modules/**"]),
]);

export default eslintConfig;

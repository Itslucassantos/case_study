import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Layer rule (Clean Architecture): domain <- application <- infrastructure/presentation.
const forbid = (patterns, message) => ({
  "no-restricted-imports": ["error", { patterns: [{ group: patterns, message }] }],
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "node_modules/**",
    "next-env.d.ts",
    "coverage/**",
    "src/generated/**",
    "docs/design-reference/**",
  ]),
  {
    // domain: pure business code, no frameworks and no outer layers
    files: ["src/modules/*/domain/**/*.ts"],
    rules: forbid(
      [
        "next",
        "next/*",
        "react",
        "react-dom",
        "@prisma/*",
        "pg",
        "**/application/**",
        "**/infrastructure/**",
        "@/components/**",
        "@/app/**",
      ],
      "The domain layer must not depend on frameworks or outer layers.",
    ),
  },
  {
    // application: use cases and ports, depends only on the domain
    files: ["src/modules/*/application/**/*.ts"],
    rules: forbid(
      [
        "next",
        "next/*",
        "react",
        "react-dom",
        "@prisma/*",
        "pg",
        "**/infrastructure/**",
        "@/components/**",
        "@/app/**",
      ],
      "The application layer must not depend on frameworks, infrastructure, or presentation.",
    ),
  },
  {
    // presentation never imports infrastructure directly: it goes through src/container.ts
    files: ["src/app/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: forbid(
      ["@/modules/*/infrastructure/**", "@prisma/*"],
      "Presentation must get dependencies from src/container.ts, not from infrastructure.",
    ),
  },
]);

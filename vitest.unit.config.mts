import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/**/*.test.ts", "tests/unit/**/*.test.ts"],
    exclude: ["**/*.int.test.ts", "node_modules/**"],
    coverage: {
      provider: "v8",
      include: ["src/modules/*/domain/**", "src/modules/*/application/**", "src/shared/**"],
      reporter: ["text", "lcov"],
    },
  },
});

import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/**/*.int.test.ts", "tests/int/**/*.int.test.ts"],
    globalSetup: ["tests/int/global-setup.ts"],
    setupFiles: ["tests/int/setup.ts"],
    fileParallelism: false, // tests share one database
    testTimeout: 20_000,
    // next-intl imports "next/server" without an extension, which only a bundler resolves.
    server: { deps: { inline: ["next-intl"] } },
  },
});

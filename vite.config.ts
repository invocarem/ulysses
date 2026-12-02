import { defineConfig } from "vitest/config";

export default defineConfig({
  server: {
    port: 5173,
    watch: { ignored: ["**/.foo-ai/**", "**/tmp/**"] },
  },
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});

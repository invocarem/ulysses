import { defineConfig } from "vitest/config";

export default defineConfig({
  // The phone loads the build from inside the app bundle, not from the root of
  // a site, so every asset is addressed relative to index.html. `dist/` is the
  // folder `capacitor.config.ts` hands to the Xcode project.
  base: "./",
  build: { outDir: "dist" },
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

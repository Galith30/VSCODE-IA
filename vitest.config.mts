import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  // Sur un ordinateur chargé, ouvrir pdf.js ou un faux navigateur dépasse 5 secondes.
  test: { include: ["tests/**/*.test.{ts,tsx}"], testTimeout: 30_000 },
});

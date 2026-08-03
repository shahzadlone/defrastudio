import { resolve } from "node:path";

import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    assetsInlineLimit: 0,
    emptyOutDir: true,
    modulePreload: {
      polyfill: false,
    },
    outDir: "../../dist/component-workbench",
    rollupOptions: {
      input: resolve(import.meta.dirname, "workbench.html"),
    },
    sourcemap: false,
    target: "es2022",
  },
});

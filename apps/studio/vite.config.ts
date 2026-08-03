import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    assetsInlineLimit: 0,
    emptyOutDir: true,
    modulePreload: {
      polyfill: false,
    },
    outDir: "../../dist/studio",
    sourcemap: false,
    target: "es2022",
  },
  preview: {
    host: "127.0.0.1",
    strictPort: true,
  },
  server: {
    host: "127.0.0.1",
    strictPort: true,
  },
});

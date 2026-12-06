import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const cg = process.env.BUILD_TARGET === "cg";
const stub = fileURLToPath(new URL("./src/platform/bytebrewStub.ts", import.meta.url));

export default defineConfig({
  base: "./",
  resolve: {
    alias: cg ? [] : [{ find: "bytebrew-web-sdk", replacement: stub }],
  },
  build: {
    target: "es2022",
    outDir: cg ? "dist-cg" : "dist",
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
});

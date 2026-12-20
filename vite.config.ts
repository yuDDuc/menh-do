import { defineConfig } from "vite";
export default defineConfig({
  build: {
    outDir: "dist/client",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("astronomy-engine")) return "planet";
          if (id.includes("@nhatnguyet")) return "lichviet";
        },
      },
    },
  },
});

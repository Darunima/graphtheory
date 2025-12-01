import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const repoName = "graphtheory";

export default defineConfig(async ({ mode, command }) => {
  // Dynamically load ESM-only plugin only when building (prevents ESM/require errors)
  let taggerPlugin: any = null;
  if (command === "build") {
    const { componentTagger } = await import("lovable-tagger");
    taggerPlugin = componentTagger();
  }

  return {
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify(
        process.env.VITE_API_URL || "http://localhost:8080"
      ),
    },

    server: {
      host: "::",
      port: 3000,
      proxy: {
        "/api": {
          target: process.env.VITE_API_URL || "http://localhost:8080",
          changeOrigin: true,
          rewrite: (p: string) => p,
        },
      },
    },

    plugins: [
      react(),
      // enable the tagger plugin only at build time
      command === "build" ? taggerPlugin : null
    ].filter(Boolean),

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },

    // ensure we don't force pre-bundling / CJS conversion for lovable-tagger
    optimizeDeps: {
      exclude: ["lovable-tagger"]
    },

    build: {
      outDir: "dist",
      commonjsOptions: {
        // no forced includes here
        include: []
      }
    },

    // Important for GitHub Pages deployment if your repo is `Darunima/graphtheory`
    base: `/${repoName}/`
  };
});

import { crawlFile } from "./src/cms/crawl";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig(({ command }) => ({
  // Parallel local previews must not overwrite each other's optimized modules.
  cacheDir:
    command === "serve" ? `node_modules/.vite/dev-${process.pid}` : "node_modules/.vite/build",
  optimizeDeps: {
    include: [
      "@tanstack/router-core",
      "@tanstack/router-core/isServer",
      "@tanstack/router-core/ssr/client",
      "seroval",
    ],
  },
  plugins: [
    { name: "salon-crawl-files", configureServer(server) {
      server.middlewares.use(async (req,res,next)=>{
        if(!["/robots.txt","/sitemap.xml"].includes(req.url || "")) return next();
        const file=crawlFile(new Request("http://"+req.headers.host+req.url));
        if(!file)return next();
        res.setHeader("Content-Type",file.headers.get("Content-Type")!);
        res.end(await file.text());
      });
    }},
    tsconfigPaths(),
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
    }),
    ...(command === "build"
      ? [
          nitro({
            preset: process.env.VERCEL ? "vercel" : "node-server",
            compressPublicAssets: { gzip: true, brotli: true },
          }),
        ]
      : []),
    react(),
  ],
  server: {
    host: "127.0.0.1",
    allowedHosts: ["marly-ocreate-demetria.ngrok-free.dev"],
    port: 5173,
    proxy: { "/api": { target: "http://127.0.0.1:4000", changeOrigin: false } },
  },
  css: { transformer: "lightningcss" },
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/gsap")) return "gsap";
        },
      },
    },
  },
}));

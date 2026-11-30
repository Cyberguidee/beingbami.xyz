import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

function walkHtml(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", "dist", ".git", "public"].includes(entry.name)) return [];
      return walkHtml(full);
    }
    return entry.name.endsWith(".html") ? [full] : [];
  });
}

const pages = walkHtml(root);
const input = Object.fromEntries(
  pages.map((file) => {
    const rel = relative(root, file).replaceAll("\\", "/");
    const key =
      rel === "index.html"
        ? "main"
        : rel.replace(/\/index\.html$/, "").replace(/\.html$/, "").replaceAll("/", "-");
    return [key, file];
  }),
);

const cleanUrls = () => ({
  name: "clean-urls",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const raw = req.url || "";
      const url = raw.split("?")[0] || "";
      const q = raw.includes("?") ? raw.slice(raw.indexOf("?")) : "";
      if (
        url.length > 1 &&
        !url.startsWith("/@") &&
        !url.startsWith("/__") &&
        !url.startsWith("/src/") &&
        !url.startsWith("/node_modules/") &&
        !url.includes(".")
      ) {
        req.url = url.endsWith("/") ? `${url}index.html${q}` : `${url}/index.html${q}`;
      } else if (url.length > 1 && url.endsWith("/") && !url.startsWith("/@") && !url.startsWith("/src/")) {
        req.url = `${url}index.html${q}`;
      }
      next();
    });
  },
  configurePreviewServer(server) {
    server.middlewares.use((req, _res, next) => {
      const raw = req.url || "";
      const url = raw.split("?")[0] || "";
      const q = raw.includes("?") ? raw.slice(raw.indexOf("?")) : "";
      if (
        url.length > 1 &&
        !url.startsWith("/@") &&
        !url.startsWith("/__") &&
        !url.startsWith("/src/") &&
        !url.startsWith("/node_modules/") &&
        !url.includes(".")
      ) {
        req.url = url.endsWith("/") ? `${url}index.html${q}` : `${url}/index.html${q}`;
      } else if (url.length > 1 && url.endsWith("/") && !url.startsWith("/@") && !url.startsWith("/src/")) {
        req.url = `${url}index.html${q}`;
      }
      next();
    });
  },
});

export default defineConfig({
  plugins: [cleanUrls()],
  server: {
    port: 5176,
    strictPort: true,
  },
  preview: {
    port: 4176,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      input,
    },
  },
});

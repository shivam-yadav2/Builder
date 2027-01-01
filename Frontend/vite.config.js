import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
// Tells search engines where the page list is. The API builds that list from
// the database, so new properties are included without a new build.
const robotsTxt = (apiUrl) => ({
  name: "robots-txt",
  generateBundle() {
    const lines = ["User-agent: *", "Disallow: /admin", "Disallow: /dashboard"];
    if (apiUrl) lines.push("", `Sitemap: ${apiUrl}/sitemap.xml`);
    this.emitFile({ type: "asset", fileName: "robots.txt", source: `${lines.join("\n")}\n` });
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    robotsTxt(loadEnv(mode, process.cwd(), "VITE_").VITE_API_BASE_URL),
  ],
  optimizeDeps: {
    include: ["@radix-ui/react-dialog"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@admin": fileURLToPath(new URL("./src/admin", import.meta.url)),
    },
  },
  build: {
    // Keep the default single vendor chunk. Manually splitting React out into
    // its own chunk caused a load-order bug in production (libraries calling
    // React.forwardRef before React initialised → white screen), so we just
    // raise the size-warning threshold instead of hand-splitting.
    chunkSizeWarningLimit: 1500,
  },
}));

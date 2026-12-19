import path from "path";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";

// https://vite.dev/config/
export default defineConfig(() => {
  // Netlify (and any root-domain host) serves from "/", GitHub Pages from
  // "/<repo>/", and a bare local build falls back to relative paths.
  const base = process.env.NETLIFY
    ? "/"
    : process.env.GITHUB_REPOSITORY
      ? `/${process.env.GITHUB_REPOSITORY.split("/")[1]}/`
      : "./";

  return {
    base,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            "react-vendor": ["react", "react-dom"],
            "motion-vendor": ["motion"],
            "icons-vendor": ["lucide-react", "react-icons", "@tabler/icons-react"],
          },
        },
      },
    },
  };
});

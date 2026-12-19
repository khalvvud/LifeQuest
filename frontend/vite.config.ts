import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
const origin =
  loadEnv("development", ".").VITE_API_PROXY || "http://127.0.0.1:8000";
const proxy = { "/api": origin, "/sanctum": origin };
export default defineConfig({
  plugins: [react(), tailwind()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ["framer-motion"],
          react: ["react-dom", "react-router-dom"],
        },
      },
    },
  },
  server: { proxy },
  preview: { proxy },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // dev: "/", сборка для GitHub Pages: "/React/task8/"
  base: command === "build" ? "/React/task8/" : "/",
}));
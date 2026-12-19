import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    exclude: [...configDefaults.exclude, "**/.playwright/**", "**/.data/**"],
    environment: "jsdom",
    fsModuleCachePath: "node_modules/.vitest-cache",
  },
});

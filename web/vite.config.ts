import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// درخواست‌های /api به بک‌اند فرستاده می‌شن، پس CORS لازم نیست
const proxy = {
  "/api": {
    target: "http://localhost:3000",
    rewrite: (path: string) => path.replace(/^\/api/, ""),
  },
};

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
});

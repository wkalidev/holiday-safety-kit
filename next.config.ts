import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  images: { formats: ["image/avif", "image/webp"], qualities: [70, 80] },
  experimental: { globalNotFound: true },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;

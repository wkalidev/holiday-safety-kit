import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // The first address moves to the current one. Checks from pages still open there keep working.
  redirects: async () => [
    {
      source: "/",
      has: [{ type: "host", value: "holiday-safety-kit.vercel.app" }],
      destination: "https://holiday.wkalidev.com/",
      permanent: true,
    },
    {
      source: "/:path((?!api/|_next/).*)",
      has: [{ type: "host", value: "holiday-safety-kit.vercel.app" }],
      destination: "https://holiday.wkalidev.com/:path",
      permanent: true,
    },
  ],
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

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a second build folder (e.g. NEXT_DIST_DIR=.next-check) lets a test build run next to a running `next start`
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      // Merged duplicate article (audit: VIGOUR derby + aquawash → one article)
      { source: "/news/vigourderbyaquawash", destination: "/news/dusch-wc-nachruesten", permanent: true },
      // Phase 1b decision: short /badinspiration URL points to the existing hub
      { source: "/badinspiration", destination: "/leistungen/bad/badinspiration-und-musterbaeder", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

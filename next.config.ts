import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// Hisab (finance app, separate Vercel project) is served at /hisab on this domain.
// HISAB_URL can point it at another deployment origin.
const hisabUrl = (process.env.HISAB_URL ?? "https://pocket-ledger-wheat.vercel.app").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    // /hisab sends its own headers (it needs camera access for receipt photos)
    return [{ source: "/((?!hisab(?:/|$)).*)", headers: securityHeaders }];
  },
  async rewrites() {
    return [
      { source: "/hisab", destination: `${hisabUrl}/hisab` },
      { source: "/hisab/:path+", destination: `${hisabUrl}/hisab/:path+` },
    ];
  },
};

export default nextConfig;

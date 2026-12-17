import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  devIndicators: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self), payment=()" },
        ],
      },
      // Pictures and films are kept for a week, so the loader's work lasts.
      ...["/work/:path(media|stills|logos)/:file*", "/audio/:file*", "/fonts/:file*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      })),
    ];
  },
  async redirects() {
    return [
      // The old logo's address. Search engines may still ask for it.
      { source: "/logo-vc.png", destination: "/logo.png", permanent: true },
      { source: "/work/yapp-multimedia", destination: "/work", permanent: true },
      {
        source: "/contact",
        destination: "/#book-call",
        permanent: true,
      },
    ];
  },
};
export default nextConfig;

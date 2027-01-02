import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep verification and canonical metadata in one place during hydration.
  htmlLimitedBots: /.*/,
  eslint: {
    ignoreDuringBuilds: true,
  },
  async redirects() {
    // Checkout used to be a separate page; it is now part of the book's own page.
    return [{ source: "/books/:slug/buy", destination: "/books/:slug", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      ...["/admin/:path*", "/dashboard/:path*", "/auth/:path*", "/api/:path*", "/login", "/signup", "/forgot-password"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ];
  },
  images: {
    // Bypass Vercel Image Optimization transformations so pre-optimised local WebP assets
    // and remote Supabase/YouTube images are served directly without hitting Hobby quota limits.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi_webp/*/hqdefault.webp",
      },
    ],
  },
};

export default nextConfig;

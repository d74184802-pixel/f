import type { NextConfig } from "next";


const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    const backend = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
    if (!backend) return [];
    const apiOrigin = new URL(backend).origin;

    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

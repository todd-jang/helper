import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.219.100'],
  output: 'standalone',
  async rewrites() {
    const tutorOrigin = process.env.AI_TUTOR_ORIGIN ?? 'http://localhost:3100';
    return [
      {
        source: '/tutor/:path*',
        destination: `${tutorOrigin}/:path*`,
      },
    ];
  },
};

export default nextConfig;

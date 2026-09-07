import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['localhost', '127.0.0.1', '192.168.219.100'],
  output: 'standalone',
};

export default nextConfig;

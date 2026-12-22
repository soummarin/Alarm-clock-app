import type { NextConfig } from "next";

const nextConfig = {
  output: 'export',          // Important pour Capacitor
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // This helps Next.js 16/Turbopack find the correct project root
    // when multiple lockfiles are present.
    turbopack: {
      root: '.',
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    domains: ["yt3.googleusercontent.com", "pbs.twimg.com", "avatars.githubusercontent.com"],
  },
};

export default nextConfig;

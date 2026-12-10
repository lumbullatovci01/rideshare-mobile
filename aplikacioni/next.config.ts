import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.3", "10.54.5.151"],
  experimental: {
    inlineCss: true,
  },
};

export default nextConfig;
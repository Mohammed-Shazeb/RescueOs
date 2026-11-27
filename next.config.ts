import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  async rewrites() {
    const backend = process.env.RESCUE_BACKEND_URL;
    return {
      beforeFiles: backend ? [{ source: "/api/:path*", destination: `${new URL(backend).origin}/api/:path*` }] : [],
    };
  },
};

export default config;

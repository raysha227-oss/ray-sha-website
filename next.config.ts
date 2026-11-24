import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: "/personal-index", destination: "/off-track", permanent: true },
      { source: "/personal-index/paintings", destination: "/off-track/paintings", permanent: true },
      {
        source: "/index",
        destination: "/off-track",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

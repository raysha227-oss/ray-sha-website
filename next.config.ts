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
      {
        source: "/work/pesticide-dispersion",
        destination: "/work/pesticide-array",
        permanent: true,
      },
      {
        source: "/work/sensor-array",
        destination: "/work/pesticide-array",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

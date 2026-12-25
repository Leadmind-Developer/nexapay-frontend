
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "cdn.nexa.com.ng",
      },
      {
        protocol: "https",
        hostname: "thetechtrep.com",
      },
      {
        protocol: "https",
        hostname: "www.thetechtrep.com",
      },
    ],
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "randomuser.me" },
      { protocol: "https", hostname: "uxmagic.blob.core.windows.net" },
      // Wildcard so admin-added posters from arbitrary URLs still render.
      // Tighten this list in production to your actual media host(s).
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;

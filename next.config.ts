import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Development only: lets a phone on the same Wi-Fi open the dev server via this
  // computer's local IP. Update it if the computer's IP changes. No effect on Vercel.
  allowedDevOrigins: ["192.168.0.30"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

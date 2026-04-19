import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    // Required for viem/wagmi in Next.js
    config.resolve.fallback = { fs: false, net: false, tls: false, ws: false };
    // Silence optional peer dep warnings from wallet SDKs
    config.resolve.alias = {
      ...config.resolve.alias,
      "@farcaster/mini-app-solana": false,
      "@react-native-async-storage/async-storage": false,
      "pino-pretty": false,
    };
    return config;
  },
};

export default nextConfig;

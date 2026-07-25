import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow Replit's proxied preview origins so /_next/* assets aren't blocked
  allowedDevOrigins: [
    "*.replit.dev",
    "*.repl.co",
    "*.replit.app",
    "*.kirk.replit.dev",
    "*.spock.replit.dev",
    "*.picard.replit.dev",
  ],
  // Transpile workspace packages used in Next.js API routes
  transpilePackages: ["@workspace/integrations-openai-ai-server"],
};

export default nextConfig;

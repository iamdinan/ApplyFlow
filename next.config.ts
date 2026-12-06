import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // No landing page: the sign-in page is the front door (decision 014).
  // Signed-in visitors are sent on from there to the dashboard.
  redirects() {
    return [{ source: "/", destination: "/sign-in", permanent: false }];
  },
  experimental: {
    optimizePackageImports: ["@mantine/core", "@mantine/hooks"],
  },
};

export default nextConfig;

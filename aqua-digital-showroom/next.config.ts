import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    async rewrites() {
    return [
      {
        source: "/images/products/:path*",
        destination:
          "https://raw.githubusercontent.com/maspeke12-cyber/aqua-catalog-digital/main/aqua-digital-showroom/public/images/products/:path*",
      },
    ];
  },
/* config options here */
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

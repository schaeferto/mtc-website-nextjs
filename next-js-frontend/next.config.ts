import { withPayload } from "@payloadcms/next/withPayload";
import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        protocol: "https",
        hostname: "media.munichtriathlonclub.de",
      },
    ],
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(withPayload(nextConfig));
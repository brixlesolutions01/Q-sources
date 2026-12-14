import type { NextConfig } from "next";

/* Static export: `next build` writes a plain HTML/CSS/JS site to ./out,
   which the staging FTP deploy uploads as-is. */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  turbopack: { root: process.cwd() },
};

export default nextConfig;

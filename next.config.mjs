/** @type {import('next').NextConfig} */
const nextConfig = process.env.PAGES_BASE_PATH === undefined
  ? {}
  : { output: "export", basePath: process.env.PAGES_BASE_PATH };

export default nextConfig;

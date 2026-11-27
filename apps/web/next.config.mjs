import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep a standard Next.js server build; the original uses static export.
  turbopack: { root: fileURLToPath(new URL('../../', import.meta.url)) },
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;

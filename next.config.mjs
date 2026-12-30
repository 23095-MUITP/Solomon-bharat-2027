import path from 'path';
import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url));
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverComponentsExternalPackages: ['pdfkit', '@prisma/client', 'bcryptjs'], serverActions: { bodySizeLimit: '8mb' } },
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  eslint: { ignoreDuringBuilds: true },
  webpack(config) { config.resolve.alias['@'] = path.join(dir, 'src'); return config; },
};
export default nextConfig;

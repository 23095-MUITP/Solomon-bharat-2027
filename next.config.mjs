import path from 'path';
import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url));
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverComponentsExternalPackages: ['pdfkit', '@prisma/client', 'bcryptjs'], serverActions: { bodySizeLimit: '8mb' } },
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  async headers() { return [{ source: '/(.*)', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }] }]; },
  eslint: { ignoreDuringBuilds: true },
  webpack(config) { config.resolve.alias['@'] = path.join(dir, 'src'); return config; },
};
export default nextConfig;

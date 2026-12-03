// next.config.ts  (raíz del proyecto, junto a package.json)
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'arosasrealty-sigma.vercel.app' }],
        destination: 'https://www.arosasrealty.com/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

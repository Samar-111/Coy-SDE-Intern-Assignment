/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/feed',
        destination: '/api/feed',
      },
      {
        source: '/swipe',
        destination: '/api/swipe',
      },
      {
        source: '/raw-matches',
        destination: '/api/matches',
      },
    ];
  },
};

module.exports = nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy all /api requests to the Express server
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:3001/api/:path*",
      },
    ];
  },
  turbopack: {},
};

export default nextConfig;

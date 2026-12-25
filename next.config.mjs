/** @type {import('next').NextConfig} */
const nextConfig = {
  // Uploaded certificates are sent through a server action, so the default
  // 1 MB body limit is too small.
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  eslint: { ignoreDuringBuilds: true },
}

export default nextConfig

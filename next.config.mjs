/** @type {import('next').NextConfig} */
const nextConfig = (phase) => ({
  output: 'standalone',
  poweredByHeader: false,
  distDir: phase === 'phase-development-server' ? '.next-dev' : '.next',
  ...(phase !== 'phase-development-server'
    ? { typescript: { tsconfigPath: 'tsconfig.build.json' } }
    : {}),
  allowedDevOrigins: [
    '*.run.app',
    '*.asia-east1.run.app',
    '*.asia-southeast1.run.app',
    '*.asia-northeast1.run.app',
    'ais-dev-wfdrr5du22shq4lk4hqpj5-958174414915.asia-east1.run.app',
    'ais-pre-wfdrr5du22shq4lk4hqpj5-958174414915.asia-east1.run.app',
  ],
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'off',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, max-age=0',
          },
        ],
      },
      {
        source: '/data/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=300, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/assets/aistudio/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=300, stale-while-revalidate=86400',
          },
        ],
      },
    ];
  },
});

export default nextConfig;

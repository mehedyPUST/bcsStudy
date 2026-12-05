/** @type {import('next').NextConfig} */
const nextConfig = (phase) => ({
  output: 'standalone',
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
        source: '/data/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/assets/aistudio/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },
});

export default nextConfig;

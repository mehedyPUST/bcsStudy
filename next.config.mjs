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
});

export default nextConfig;

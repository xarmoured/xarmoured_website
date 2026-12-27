import path from 'node:path';
import type { NextConfig } from 'next';
// v2 design flag (src/lib/design.ts). Fonts are chosen per build, not per request: next/font
// preloads every font in a layout's module graph, so v1 builds must not import the v2 font module.
const designFonts =
  process.env.NEXT_PUBLIC_DESIGN_V2 === 'true'
    ? './src/design/fonts-v2.ts'
    : './src/design/fonts-v1.ts';
const config: NextConfig = {
  poweredByHeader: false,
  // Put the title and description in <head> for every client. By default Next streams them after
  // the content except for a short list of bots, which leaves out most AI crawlers.
  htmlLimitedBots: /.*/,
  // Video stills on the Protocol page, fetched by this server (src/components/v2/video.tsx).
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'i.ytimg.com', port: '', pathname: '/vi/**', search: '' },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts'],
    webpackMemoryOptimizations: true,
    devMemoryThresholdRestart: process.env.XARMOURED_DEMO_NAMESPACE !== 'e2e',
  },
  serverExternalPackages: ['@electric-sql/pglite'],
  turbopack: { resolveAlias: { 'xarmoured-design-fonts': designFonts } },
  webpack(webpackConfig) {
    webpackConfig.resolve.alias = {
      ...webpackConfig.resolve.alias,
      'xarmoured-design-fonts': path.resolve(designFonts),
    };
    // The persistent cache does not see alias changes, so flipping the flag would reuse the
    // other design's fonts. Key the cache on the alias target.
    if (webpackConfig.cache && typeof webpackConfig.cache === 'object')
      webpackConfig.cache.version = `${webpackConfig.cache.version ?? ''}|fonts:${designFonts}`;
    return webpackConfig;
  },
  async redirects() {
    return [
      // /industries is the canonical Solutions route; /solutions is supported as a redirect.
      { source: '/solutions', destination: '/industries', permanent: true },
      // /security is the canonical disclosure route.
      { source: '/responsible-disclosure', destination: '/security', permanent: true },
    ];
  },
};
export default config;

import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// Security headers
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Security: Disable source maps in production
  productionBrowserSourceMaps: false,

  // Security: Remove console logs in production (except errors)
  compiler: {
    removeConsole:
      process.env.NODE_ENV === 'production'
        ? { exclude: ['error', 'warn'] }
        : false,
  },

  // Security headers
  async headers() {
    return [
      {
        // Apply to all routes
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },

  images: {
    // WebP only — skip AVIF which is 5-10x slower to encode on shared hosting
    formats: ['image/webp'],
    // Short cache TTL so newly uploaded images appear without restart
    // Images are already optimized at upload time (WebP conversion via Sharp)
    minimumCacheTTL: 60,
    // Fewer breakpoints = fewer variants to process, 1920 kept for full-width hero
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [128, 256],
    // Allow images from these domains
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'thehappysalad.com',
        pathname: '/images/**',
      },
      {
        protocol: 'https',
        hostname: 'www.thehappysalad.com',
        pathname: '/images/**',
      },
    ],
  },

  // Redirect old PHP pages to new routes (SEO: transfers link equity)
  async redirects() {
    return [
      { source: '/index.php', destination: '/en', permanent: true },
      { source: '/menu.php', destination: '/en/menu', permanent: true },
      { source: '/contactus.php', destination: '/en/contact', permanent: true },
      { source: '/contact.php', destination: '/en/contact', permanent: true },
      { source: '/contact-us.php', destination: '/en/contact', permanent: true },
      { source: '/about.php', destination: '/en/concept', permanent: true },
      { source: '/catering.php', destination: '/en/catering', permanent: true },
      { source: '/blog.php', destination: '/en/blog', permanent: true },
      // Old non-PHP URLs still indexed by Google
      { source: '/contact-us', destination: '/en/contact', permanent: true },
      // Catch any other .php pages
      { source: '/:path*.php', destination: '/en', permanent: true },
    ];
  },

  // Experimental features
  experimental: {
    serverComponentsExternalPackages: ['sharp'],
  },
};

export default withNextIntl(nextConfig);

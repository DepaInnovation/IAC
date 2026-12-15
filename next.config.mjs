/** @type {import('next').NextConfig} */

const CSP_DIRECTIVES = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://staticimgly.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://*.supabase.co https://thesvg.org https://raw.githubusercontent.com",
  "media-src 'self' blob:",
  "worker-src 'self' blob: https://cdn.jsdelivr.net https://staticimgly.com",
  "connect-src 'self' blob: data: https://ipwho.is https://api.bigdatacloud.net https://api.aladhan.com https://cdn.jsdelivr.net https://staticimgly.com https://*.supabase.co https://thesvg.org https://raw.githubusercontent.com",
  "frame-src 'self' https://online.fliphtml5.com https://stellarium.com"
].join('; ');

const ADMIN_CSP_DIRECTIVES = CSP_DIRECTIVES.replace(
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'"
);

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP_DIRECTIVES },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
  { key: 'Origin-Agent-Cluster', value: '?1' },
  { key: 'Permissions-Policy', value: 'camera=(self), geolocation=(self), microphone=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()' }
];

const nextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    '/**': ['./src/templates/**/*']
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' }
    ]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: SECURITY_HEADERS
      },
      {
        source: '/assets/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
        ]
      },
      {
        source: '/js/vendor/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
        ]
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: ADMIN_CSP_DIRECTIVES },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' }
        ]
      },
      {
        source: '/admin',
        headers: [
          { key: 'Content-Security-Policy', value: ADMIN_CSP_DIRECTIVES },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' }
        ]
      }
    ];
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/club.html', destination: '/club', permanent: true },
      { source: '/members.html', destination: '/members', permanent: true },
      { source: '/admin.html', destination: '/admin', permanent: true },
      { source: '/sundial.html', destination: '/sundial', permanent: true },
      { source: '/telescope.html', destination: '/telescope', permanent: true },
      { source: '/stellarium.html', destination: '/stellarium', permanent: true },
      { source: '/star-game.html', destination: '/star-game', permanent: true },
      { source: '/book.html', destination: '/book', permanent: true }
    ];
  }
};

export default nextConfig;

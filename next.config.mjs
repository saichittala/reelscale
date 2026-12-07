/** @type {import('next').NextConfig} */
const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true';

const nextConfig = {
  serverExternalPackages: ["groq-sdk", "nodemailer"],
  output: isStaticExport ? 'export' : undefined,
  trailingSlash: isStaticExport ? true : undefined,
  ...(isStaticExport && {
    outputFileTracingExcludes: {
      '*': ['./app/api/**'],
    },
  }),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "cdnjs.cloudflare.com",
      },
      {
        protocol: "https",
        hostname: "fonts.googleapis.com",
      },
    ],
  },
  transpilePackages: [],
  ...(!isStaticExport && {
    async redirects() {
      return [
        {
          source: "/blog/shortform-video-blueprint-for-hyderabad-real-estate-agents-sell-properties-faster",
          destination: "/blog/instagram-reels-for-real-estate-hyderabad",
          permanent: true,
        },
        {
          source: "/blog/instagram-reels-strategies-for-hyderabad-real-estate-agents-to-close-deals-faster",
          destination: "/blog/instagram-reels-for-real-estate-hyderabad",
          permanent: true,
        },
        {
          source: "/blog/stepbystep-guide-paid-instagram-reel-ads-hyderabad-smbs",
          destination: "/blog/instagram-reel-ads-guide-hyderabad",
          permanent: true,
        },
        {
          source: "/blog/instagram-reels-advertising-for-hyderabad-businesses",
          destination: "/blog/instagram-reel-ads-guide-hyderabad",
          permanent: true,
        },
        {
          source: "/blog/reel-makers-video-production-services-hyderabad",
          destination: "/blog/reel-makers-video-production-hyderabad-guide",
          permanent: true,
        },
        {
          source: "/blog/hyderabad-restaurants-drive-reservations-with-instagram-reels",
          destination: "/blog/instagram-reels-advertising-hyderabad-restaurants",
          permanent: true,
        },
      ];
    },
    async headers() {
      return [
        {
          source: "/:path*",
          headers: [
            {
              key: "Content-Security-Policy",
              value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://www.instagram.com https://*.instagram.com https://www.googletagmanager.com https://www.clarity.ms; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https://cdn.sanity.io https://images.unsplash.com https://*.instagram.com https://www.clarity.ms; font-src 'self' https://fonts.gstatic.com; frame-src 'self' https://www.instagram.com https://*.instagram.com https://www.youtube.com https://*.youtube.com; connect-src 'self' https://*.sanity.io https://script.google.com https://script.googleusercontent.com https://*.googleusercontent.com https://*.clarity.ms https://*.google-analytics.com; upgrade-insecure-requests;",
            },
            {
              key: "Referrer-Policy",
              value: "strict-origin-when-cross-origin",
            },
            {
              key: "X-Frame-Options",
              value: "DENY",
            },
            {
              key: "X-Content-Type-Options",
              value: "nosniff",
            },
            {
              key: "X-DNS-Prefetch-Control",
              value: "on",
            },
            {
              key: "Strict-Transport-Security",
              value: "max-age=31536000; includeSubDomains; preload",
            },
            {
              key: "Permissions-Policy",
              value: "camera=(), microphone=(), geolocation=()",
            },
          ],
        },
        {
          source: "/assets/:path*",
          headers: [
            {
              key: "Cache-Control",
              value: "public, max-age=31536000, immutable",
            },
          ],
        },
      ];
    },
  }),
};

export default nextConfig;
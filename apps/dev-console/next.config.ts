import type { NextConfig } from "next"
import path from "path"

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // The console reads the local fleet observatory over the loopback interface.
  "connect-src 'self' http://127.0.0.1:3012 http://localhost:3012",
  "worker-src 'self' blob:",
].join("; ")

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/state"],
  reactStrictMode: false,
  cacheComponents: false,
  // The console is opened on the loopback interface, and the development
  // resources must be allowed from it.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
        ],
      },
    ]
  },
  turbopack: {
    root: path.resolve(__dirname, "../../"),
  },
}

export default nextConfig

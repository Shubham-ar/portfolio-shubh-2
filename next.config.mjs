/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The old Vercel address still gets links, so send it to the real domain.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "shubhamjhamb.vercel.app" }],
        destination: "https://www.shubhamjhamb.ca/:path*",
        permanent: true,
      },
    ];
  },
  env: {
    // Shown in the footer. Set by Vercel, empty when running locally.
    NEXT_PUBLIC_COMMIT: process.env.VERCEL_GIT_COMMIT_SHA ?? "",
  },
};

export default nextConfig;

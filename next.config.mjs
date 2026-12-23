/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    // Shown in the footer. Set by Vercel, empty when running locally.
    NEXT_PUBLIC_COMMIT: process.env.VERCEL_GIT_COMMIT_SHA ?? "",
  },
};

export default nextConfig;

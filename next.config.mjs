/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // 90 is used for project screenshots (text-heavy UI looks soft at the default 75)
    qualities: [75, 90],
  },
};

export default nextConfig;

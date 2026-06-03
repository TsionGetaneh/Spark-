/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: [
            'localhost',
            'your-account-id.r2.cloudflarestorage.com',
            'imagedelivery.net',
            'api.dicebear.com',
        ],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '*.r2.cloudflarestorage.com',
            },
        ],
    },
};

module.exports = nextConfig;

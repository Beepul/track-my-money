import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
             // Profile images
            {
                protocol: "http",
                hostname: "localhost",
                port: "5000",
                pathname: "/api/v1/uploads/profile/**",
            },
            // Transaction receipts
            {
                protocol: "http",
                hostname: "localhost",
                port: "5000",
                pathname: "/api/v1/uploads/transaction/**",
            },
            // Google profile images
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
                pathname: "/**",
            },
        ],
    },
    experimental: {
        serverActions: {
            bodySizeLimit: "5mb",
        },
    },
};

export default nextConfig;


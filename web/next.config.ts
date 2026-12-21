import type { NextConfig } from "next";

const wordpress = new URL(process.env.WORDPRESS_URL ?? "http://localhost:8890");
const isLocal = wordpress.hostname === "localhost";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    remotePatterns: [
      {
        protocol: wordpress.protocol === "https:" ? "https" : "http",
        hostname: wordpress.hostname,
        port: wordpress.port,
        pathname: "/wp-content/uploads/**",
      },
    ],
    dangerouslyAllowLocalIP: isLocal,
    // The static copy for Netlify (scripts/demo) has no image server of its own.
    ...(process.env.STATIC_DEMO
      ? { loader: "custom" as const, loaderFile: "./lib/image-loader.ts" }
      : {}),
  },
  // Addresses from the old website keep working.
  async redirects() {
    const old: Record<string, string> = {
      "/index.html": "/",
      "/apresentacao.html": "/",
      "/contato.html": "/contato",
      "/imigracao.html": "/historia",
      "/centenario.html": "/centenario",
      "/centenario/centenario.html": "/galerias/centenario-e-80-anos",
      "/centenario/armazenamento.html": "/galerias/chegada-do-yukidaruma",
      "/centenario/expodaruma.html": "/galerias/exposicao-yukidaruma",
      "/grupos/bailekai.html": "/grupos/bailekai",
      "/grupos/higuma.html": "/grupos",
      "/grupos/higuma": "/grupos",
      "/grupos/ishin.html": "/grupos/ishin",
      "/grupos/pag-constru.html": "/grupos",
    };
    return Object.entries(old)
      .map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      }))
      .concat({
        source: "/galerias",
        destination: "/centenario",
        permanent: false,
      });
  },
};

export default nextConfig;

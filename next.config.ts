import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Envoi d'images depuis l'admin : 4 Mo, plus l'enveloppe de la requête.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
};

export default nextConfig;

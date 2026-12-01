import type { NextConfig } from "next";

const securityHeaders = [
  // Le navigateur ne devine pas le type des fichiers.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Le site ne peut pas être affiché dans le cadre d'un autre site.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Envoi de fichiers depuis l'admin : 4 Mo, plus l'enveloppe de la requête.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

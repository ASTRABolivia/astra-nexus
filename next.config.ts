import type { NextConfig } from "next";

// Dominios desde los que se abre la plataforma (astrabolivia.org la muestra en /academy).
const dominios = (process.env.DOMINIOS_PERMITIDOS ?? "astrabolivia.org,www.astrabolivia.org")
  .split(",")
  .map((d) => d.trim())
  .filter(Boolean);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const hostSupabase = url ? new URL(url).hostname : "*.supabase.co";

const nextConfig: NextConfig = {
  // La plataforma vive en astrabolivia.org/academy (el portal de gerencia la muestra con un rewrite).
  basePath: "/academy",
  images: {
    remotePatterns: [{ protocol: "https", hostname: hostSupabase, pathname: "/storage/v1/object/public/**" }],
  },
  experimental: {
    serverActions: { allowedOrigins: dominios },
  },
};

export default nextConfig;

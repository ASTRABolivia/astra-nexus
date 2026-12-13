import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

// Mapa del sitio para Google: la portada y cada curso publicado (astrabolivia.org/academy/sitemap.xml).
const sitio = (process.env.URL_SITIO ?? "https://astrabolivia.org/academy").replace(/\/$/, "");
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const portada = { url: `${sitio}/`, changeFrequency: "weekly" as const, priority: 1 };
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return [portada];
  // Sin sesión: solo lo que cualquiera puede ver (cursos publicados).
  const supabase = createClient(url, anon, { auth: { persistSession: false } });
  const { data } = await supabase.from("nx_cursos").select("slug, actualizado_en").eq("estado", "publicado");
  return [
    portada,
    ...(data ?? []).map((c) => ({
      url: `${sitio}/cursos/${c.slug}`,
      lastModified: c.actualizado_en ? new Date(c.actualizado_en) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

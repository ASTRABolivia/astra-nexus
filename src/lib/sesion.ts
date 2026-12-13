import { cache } from "react";
import { redirect } from "next/navigation";
import { crearCliente } from "./supabase/server";
import type { Estudiante } from "./tipos";

/**
 * Quién visita (puede ser nadie). Cacheada por petición.
 * La cuenta es la misma de toda la base de ASTRA: un estudiante tiene ficha en nx_estudiantes;
 * alguien del equipo tiene perfil (y puede además inscribirse, con lo que se le crea su ficha).
 */
export const obtenerSesion = cache(async () => {
  const supabase = await crearCliente();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let estudiante: Estudiante | null = null;
  let equipo: { nombre: string; gestiona: boolean } | null = null;
  if (user) {
    const [{ data: ficha }, { data: perfil }, { data: gestiona }] = await Promise.all([
      supabase.from("nx_estudiantes").select("id, email, nombre, ciudad, pais, institucion, acepta_novedades").eq("id", user.id).maybeSingle(),
      supabase.from("perfiles").select("nombre, activo").eq("id", user.id).maybeSingle(),
      supabase.rpc("nx_equipo"),
    ]);
    estudiante = (ficha as Estudiante | null) ?? null;
    if (perfil?.activo) equipo = { nombre: perfil.nombre as string, gestiona: gestiona === true };
  }
  // Nombre a mostrar: el de la ficha, o el del equipo, o el inicio del correo.
  const nombre = (estudiante?.nombre || equipo?.nombre || user?.email?.split("@")[0] || "").trim();
  return { supabase, user, estudiante, equipo, nombre };
});

/** Exige haber entrado; si no, manda a /entrar y luego vuelve a `volver`. */
export async function exigirSesion(volver = "/") {
  const sesion = await obtenerSesion();
  if (!sesion.user) redirect(`/entrar?volver=${encodeURIComponent(volver)}`);
  return { ...sesion, user: sesion.user };
}

/** Solo rutas internas (evita que ?volver= mande a otra web). */
export function rutaSegura(r: string | null | undefined, porDefecto = "/") {
  if (!r || !r.startsWith("/") || r.startsWith("//") || r.includes("\\")) return porDefecto;
  return r;
}

import { obtenerSesion } from "./sesion";
import type { CursoConTemario, Leccion, Modulo } from "./tipos";
import { SELECT_TEMARIO } from "./tipos";

/** Ordena módulos y lecciones por su campo `orden`. */
export function ordenarTemario<T extends { modulos: Modulo[] }>(curso: T): T {
  const modulos = [...(curso.modulos ?? [])]
    .sort((a, b) => a.orden - b.orden)
    .map((m) => ({ ...m, lecciones: [...(m.lecciones ?? [])].sort((a, b) => a.orden - b.orden) }));
  return { ...curso, modulos };
}

export const leccionesEnOrden = (c: { modulos: Modulo[] }): Leccion[] => c.modulos.flatMap((m) => m.lecciones);

/**
 * Curso por su dirección, con temario, más la inscripción y el avance de quien visita.
 * La base decide qué se ve: publicado para todos; archivado solo para sus inscritos; borrador solo para su equipo.
 */
export async function obtenerCursoPorSlug(slug: string) {
  const { supabase, user } = await obtenerSesion();
  const { data } = await supabase.from("aca_cursos").select(SELECT_TEMARIO).eq("slug", slug).maybeSingle();
  if (!data) return null;
  const curso = ordenarTemario(data as unknown as CursoConTemario);

  let inscrito = false;
  let gestiona = false;
  const hechas = new Set<string>();
  if (user) {
    const [{ data: ins }, { data: prog }, { data: g }] = await Promise.all([
      supabase.from("aca_inscripciones").select("curso_id").eq("curso_id", curso.id).eq("estudiante_id", user.id).maybeSingle(),
      supabase.from("aca_progreso").select("leccion_id").eq("curso_id", curso.id).eq("estudiante_id", user.id).not("completada_en", "is", null),
      supabase.rpc("aca_gestiona_curso", { c: curso.id }),
    ]);
    inscrito = !!ins;
    gestiona = g === true;
    (prog ?? []).forEach((p) => hechas.add(p.leccion_id as string));
  }
  const total = leccionesEnOrden(curso).length;
  const avance = total ? Math.round((hechas.size / total) * 100) : 0;
  return { curso, inscrito, gestiona, hechas, total, avance };
}

/** URL pública de una portada (bucket academy-portadas). */
export function urlPortada(path: string | null) {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/academy-portadas/${path}`;
}

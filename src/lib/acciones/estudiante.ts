"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { obtenerSesion } from "../sesion";
import type { Estado } from "../tipos";

/**
 * Inscripción gratuita. Si quien se inscribe es del equipo de ASTRA (tiene perfil pero no ficha de estudiante),
 * primero se le crea su ficha: así también puede tomar cursos con su misma cuenta.
 */
export async function inscribirse(cursoId: string, slug: string, primeraLeccion: string | null): Promise<Estado> {
  const { supabase, user, estudiante, nombre } = await obtenerSesion();
  if (!user) redirect(`/registro?volver=${encodeURIComponent(`/cursos/${slug}`)}`);
  if (!estudiante) {
    const { error } = await supabase
      .from("aca_estudiantes")
      .upsert({ id: user.id, email: user.email ?? "", nombre }, { onConflict: "id", ignoreDuplicates: true });
    if (error) return { error: "No se pudo preparar tu cuenta de estudiante. Intenta de nuevo." };
  }
  const { error } = await supabase.from("aca_inscripciones").insert({ estudiante_id: user.id, curso_id: cursoId, origen: "web" });
  if (error && error.code !== "23505") return { error: "No se pudo completar la inscripción. Intenta de nuevo." };
  revalidatePath("/", "layout");
  redirect(primeraLeccion ? `/cursos/${slug}/${primeraLeccion}` : `/cursos/${slug}`);
}

/** Marca o desmarca una lección. El avance queda guardado en la base (sirve igual para la futura app). */
export async function marcarLeccion(leccionId: string, completada: boolean): Promise<Estado> {
  const { supabase, user } = await obtenerSesion();
  if (!user) return { error: "Tu sesión se cerró. Vuelve a entrar." };
  const { error } = await supabase
    .from("aca_progreso")
    .upsert({ estudiante_id: user.id, leccion_id: leccionId, completada_en: completada ? new Date().toISOString() : null }, { onConflict: "estudiante_id,leccion_id" });
  if (error) return { error: "No se pudo guardar tu avance. ¿Estás inscrito en el curso?" };
  revalidatePath("/", "layout");
  return {};
}

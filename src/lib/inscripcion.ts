import "server-only";
import { NIVELES } from "./inscripcion-opciones";
import { crearClienteAdmin } from "./supabase/server";

/** Lo que el formulario muestra de cada grupo presencial abierto (sin datos del mentor ni de los inscritos). */
export type GrupoAbierto = {
  id: string;
  programa: string;
  colegio: string;
  nivel: string | null;
  nombre: string;
  sede: string;
  dias: string;
  horario: string;
  edad_min: number | null;
  edad_max: number | null;
  inicio: string | null;
};

/** Grupos presenciales abiertos, para elegir programa y horario. Los lee el servidor (la tabla no es pública). */
export async function gruposAbiertos(): Promise<GrupoAbierto[]> {
  const admin = crearClienteAdmin();
  const { data, error } = await admin
    .from("ac_grupos")
    .select("id, programa, colegio, nivel, nombre, sede, dias, horario, edad_min, edad_max, inicio")
    .eq("abierto", true)
    .order("colegio")
    .order("programa")
    .order("inicio", { ascending: true, nullsFirst: false });
  if (error) console.error("[inscripcion] No se pudieron leer los grupos abiertos:", error.message);
  return (data ?? []) as GrupoAbierto[];
}

/** "Sábados · 9:00 a 11:00 · Sede Sopocachi · 8 a 12 años" */
export function textoGrupo(g: Pick<GrupoAbierto, "nombre" | "dias" | "horario" | "sede" | "edad_min" | "edad_max">) {
  const edades =
    g.edad_min != null && g.edad_max != null
      ? `${g.edad_min} a ${g.edad_max} años`
      : g.edad_min != null
        ? `desde ${g.edad_min} años`
        : g.edad_max != null
          ? `hasta ${g.edad_max} años`
          : "";
  return [g.nombre, g.dias, g.horario, g.sede && `Sede ${g.sede}`, edades].filter(Boolean).join(" · ") || "Horario por confirmar";
}

/** "San Agustín · 3° y 4° de primaria · Sábados · 9:00 a 10:30" */
export function textoGrupoCompleto(g: Pick<GrupoAbierto, "colegio" | "nivel" | "nombre" | "dias" | "horario" | "sede" | "edad_min" | "edad_max">) {
  return [g.colegio, g.nivel ? NIVELES[g.nivel] : "", textoGrupo(g)].filter(Boolean).join(" · ");
}

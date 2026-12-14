import "server-only";
import { cursosDelGrupo, textoEdades, type GrupoOpcion } from "./inscripcion-opciones";
import { crearClienteAdmin } from "./supabase/server";

export type GrupoAbierto = GrupoOpcion;

/** Grupos presenciales abiertos (cursos modulares y talleres), para elegir horario. Los lee el servidor (la tabla no es pública). */
export async function gruposAbiertos(): Promise<GrupoAbierto[]> {
  const admin = crearClienteAdmin();
  const { data, error } = await admin
    .from("ac_grupos")
    .select("id, tipo, programa, colegio, nivel, cursos, para_todos, nombre, sede, dias, horario, edad_min, edad_max, inicio, fin, iniciativa:iniciativas(nombre, evento:eventos(titulo))")
    .eq("abierto", true)
    // Los grupos que ya terminaron no se ofrecen (fecha de Bolivia).
    .or(`fin.is.null,fin.gte.${new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10)}`)
    .order("colegio")
    .order("programa")
    .order("inicio", { ascending: true, nullsFirst: false });
  if (error) console.error("[inscripcion] No se pudieron leer los grupos abiertos:", error.message);
  return ((data ?? []) as unknown as (Omit<GrupoAbierto, "taller"> & { iniciativa: { nombre: string; evento: { titulo: string } | null } | null })[]).map(({ iniciativa, ...g }) => ({
    ...g,
    tipo: g.tipo === "taller" ? "taller" : "modular",
    cursos: g.cursos ?? [],
    para_todos: !!g.para_todos,
    colegio: g.colegio.trim(),
    taller: g.tipo === "taller" ? (iniciativa?.evento?.titulo ?? iniciativa?.nombre ?? (g.programa !== "ASTRA Academy" ? g.programa : "")) : "",
  }));
}

/** "Sábados · 9:00 a 11:00 · Sede Sopocachi · 8 a 12 años" */
export function textoGrupo(g: Pick<GrupoAbierto, "nombre" | "dias" | "horario" | "sede" | "edad_min" | "edad_max">) {
  const edades = textoEdades(g);
  return [g.nombre, g.dias, g.horario, g.sede && `Sede ${g.sede}`, edades].filter(Boolean).join(" · ") || "Horario por confirmar";
}

/** "San Agustín · 3° y 4° de primaria · Sábados · 9:00 a 10:30" (los talleres empiezan con "Taller"). */
export function textoGrupoCompleto(
  g: Pick<GrupoAbierto, "colegio" | "nivel" | "nombre" | "dias" | "horario" | "sede" | "edad_min" | "edad_max"> & { tipo?: string | null; cursos?: string[] | null },
) {
  const tipo = g.tipo === "taller" ? "taller" : "modular";
  return [tipo === "taller" ? "Taller" : "", g.colegio, cursosDelGrupo({ tipo, nivel: g.nivel, cursos: g.cursos ?? [] }), textoGrupo(g)].filter(Boolean).join(" · ");
}

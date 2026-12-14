// Listas del formulario de inscripción que también usa el navegador.

/** Cursos del colegio, tal como se guardan en la inscripción. */
export const CURSOS = [
  ...[1, 2, 3, 4, 5, 6].map((n) => `${n}° de primaria`),
  ...[1, 2, 3, 4, 5, 6].map((n) => `${n}° de secundaria`),
];

/** Los grupos presenciales juntan cursos de dos en dos (igual que ac_nivel() en la base). */
export const NIVELES: Record<string, string> = {
  primaria_1_2: "1° y 2° de primaria",
  primaria_3_4: "3° y 4° de primaria",
  primaria_5_6: "5° y 6° de primaria",
  secundaria_1_2: "1° y 2° de secundaria",
  secundaria_3_4: "3° y 4° de secundaria",
  secundaria_5_6: "5° y 6° de secundaria",
};

export function nivelDeCurso(curso: string): string | null {
  const m = curso.match(/^([1-6])° de (primaria|secundaria)$/);
  if (!m) return null;
  const n = Number(m[1]);
  return `${m[2]}_${n <= 2 ? "1_2" : n <= 4 ? "3_4" : "5_6"}`;
}

export const PARENTESCOS = ["Mamá", "Papá", "Tutor(a)", "Abuelo(a)", "Tío(a)", "Hermano(a)", "Otro"];
export const COMO_NOS_CONOCIO = ["Por el colegio", "Facebook", "Instagram", "TikTok", "WhatsApp", "Un amigo o familiar", "Un evento de ASTRA", "Otro"];
export const OTRO_COLEGIO = "__otro__";

/** Las oficinas de ASTRA Bolivia: ahí estudian quienes vienen de colegios donde ASTRA no da clases. */
export const ASTRA_HOUSE = "ASTRA House";
export const esAstraHouse = (colegio: string) => colegio.trim().toLowerCase() === ASTRA_HOUSE.toLowerCase();

/** Oferta académica presencial: cursos modulares (durante el año, por niveles) o talleres (por edades). */
export type Oferta = "modular" | "taller";
export const OFERTAS: { clave: Oferta; nombre: string; descripcion: string }[] = [
  { clave: "modular", nombre: "Curso modular", descripcion: "Clases por módulos durante el año, en su colegio, con su grupo de curso." },
  { clave: "taller", nombre: "Taller", descripcion: "Talleres por edades (de verano, temáticos…), en su colegio o abiertos a todos." },
];

/** Lo que el formulario sabe de cada grupo abierto (sin datos del mentor ni de los inscritos). */
export type GrupoOpcion = {
  id: string;
  tipo: Oferta;
  taller: string;
  programa: string;
  colegio: string;
  nivel: string | null;
  cursos: string[];
  para_todos: boolean;
  nombre: string;
  sede: string;
  dias: string;
  horario: string;
  edad_min: number | null;
  edad_max: number | null;
  inicio: string | null;
  fin: string | null;
};

/** ["3° de primaria", "4° de primaria", "5° de primaria"] → "3° a 5° de primaria" */
export function textoCursos(cursos: string[] | null | undefined): string {
  const partes: string[] = [];
  for (const nivel of ["primaria", "secundaria"]) {
    const n = CURSOS.filter((c) => c.endsWith(nivel) && (cursos ?? []).includes(c))
      .map((c) => Number(c[0]))
      .sort((a, b) => a - b);
    if (!n.length) continue;
    const seguidos = n.every((x, i) => i === 0 || x === n[i - 1] + 1);
    const numeros =
      n.length === 1 ? `${n[0]}°` : seguidos && n.length > 2 ? `${n[0]}° a ${n.at(-1)}°` : `${n.slice(0, -1).map((x) => `${x}°`).join(", ")} y ${n.at(-1)}°`;
    partes.push(`${numeros} de ${nivel}`);
  }
  return partes.join(" y ");
}

export const cursosDelGrupo = (g: Pick<GrupoOpcion, "tipo" | "nivel" | "cursos">) =>
  g.tipo === "taller" ? textoCursos(g.cursos) : g.nivel ? (NIVELES[g.nivel] ?? "") : "";

export function textoEdades(g: Pick<GrupoOpcion, "edad_min" | "edad_max">) {
  if (g.edad_min != null && g.edad_max != null) return `${g.edad_min} a ${g.edad_max} años`;
  if (g.edad_min != null) return `desde ${g.edad_min} años`;
  if (g.edad_max != null) return `hasta ${g.edad_max} años`;
  return "";
}

/** ¿El grupo acepta esa edad? (sin edad todavía, sí) */
export const edadAceptada = (g: Pick<GrupoOpcion, "edad_min" | "edad_max">, anios: number | null) =>
  anios == null || ((g.edad_min == null || anios >= g.edad_min) && (g.edad_max == null || anios <= g.edad_max));

/**
 * Grupos que se le ofrecen a un estudiante (igual que ac_ubicar() en la base):
 * · Curso modular: los de su colegio y su nivel; si eligió "Otro colegio", los de ASTRA House.
 * · Taller: los que aceptan su curso y son de su colegio, abiertos a cualquier colegio o sin colegio;
 *   si su colegio no tiene talleres, también los de ASTRA House.
 */
export function gruposPara<G extends Pick<GrupoOpcion, "tipo" | "colegio" | "nivel" | "cursos" | "para_todos">>(
  grupos: G[],
  oferta: Oferta,
  colegio: string,
  otroColegio: boolean,
  curso: string,
): G[] {
  const mismo = (g: G) => !otroColegio && g.colegio.trim().toLowerCase() === colegio.trim().toLowerCase();
  const deTipo = grupos.filter((g) => (g.tipo ?? "modular") === oferta);
  if (oferta === "modular") {
    const nivel = nivelDeCurso(curso);
    return deTipo.filter((g) => (otroColegio ? esAstraHouse(g.colegio) : mismo(g)) && (!g.nivel || g.nivel === nivel));
  }
  const suColegioTiene = deTipo.some((g) => g.colegio && mismo(g));
  return deTipo.filter(
    (g) => (g.para_todos || !g.colegio.trim() || mismo(g) || (!suColegioTiene && esAstraHouse(g.colegio))) && (!g.cursos?.length || g.cursos.includes(curso)),
  );
}

/** Años cumplidos a partir de "aaaa-mm-dd" (o null). */
export function edadDe(fecha: string): number | null {
  const m = fecha.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const hoy = new Date();
  let n = hoy.getFullYear() - Number(m[1]);
  if (hoy.getMonth() + 1 < Number(m[2]) || (hoy.getMonth() + 1 === Number(m[2]) && hoy.getDate() < Number(m[3]))) n--;
  return n >= 0 && n < 120 ? n : null;
}

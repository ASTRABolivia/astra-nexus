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

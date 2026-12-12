import type { Nivel, TipoLeccion } from "./tipos";

/** Temas de los cursos, con los colores de su portada dibujada (cuando no hay foto). */
export const TEMAS: { clave: string; nombre: string; fondo: string; planeta: string }[] = [
  { clave: "astronomia", nombre: "Astronomía", fondo: "#141a45", planeta: "#f6d18b" },
  { clave: "coheteria", nombre: "Cohetería", fondo: "#000422", planeta: "#c53f2f" },
  { clave: "planetaria", nombre: "Ciencias planetarias", fondo: "#141a45", planeta: "#d9653b" },
  { clave: "astrobiologia", nombre: "Astrobiología", fondo: "#0b2a3a", planeta: "#3fb6a8" },
  { clave: "fisica", nombre: "Física", fondo: "#000422", planeta: "#e4e6ee" },
  { clave: "satelites", nombre: "Satélites", fondo: "#141a45", planeta: "#5b7bd5" },
  { clave: "otro", nombre: "Otros temas", fondo: "#141a45", planeta: "#b5403a" },
];

export const tema = (clave: string) => TEMAS.find((t) => t.clave === clave) ?? TEMAS[TEMAS.length - 1];

export const NIVELES: { clave: Nivel; nombre: string }[] = [
  { clave: "basico", nombre: "Básico" },
  { clave: "intermedio", nombre: "Intermedio" },
  { clave: "avanzado", nombre: "Avanzado" },
];
export const textoNivel = (n: string) => NIVELES.find((x) => x.clave === n)?.nombre ?? n;

export const TIPOS_LECCION: { clave: TipoLeccion; nombre: string }[] = [
  { clave: "video", nombre: "Video" },
  { clave: "lectura", nombre: "Lectura" },
  { clave: "reto", nombre: "Reto práctico" },
];
export const textoTipo = (t: string) => TIPOS_LECCION.find((x) => x.clave === t)?.nombre ?? t;

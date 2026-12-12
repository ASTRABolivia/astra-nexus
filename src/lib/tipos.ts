// Tablas aca_* de la base compartida con el Portal de Gerencia (misma base de Supabase).
export type EstadoCurso = "borrador" | "revision" | "publicado" | "archivado";
export type Nivel = "basico" | "intermedio" | "avanzado";
export type TipoLeccion = "video" | "lectura" | "reto";

/** Ficha del estudiante (aca_estudiantes). */
export type Estudiante = {
  id: string;
  email: string;
  nombre: string;
  ciudad: string | null;
  pais: string;
  institucion: string | null;
  acepta_novedades: boolean;
};

export type Curso = {
  id: string;
  slug: string;
  titulo: string;
  resumen: string;
  descripcion: string;
  tema: string;
  nivel: Nivel;
  duracion_texto: string;
  portada_path: string | null;
  estado: EstadoCurso;
  destacado: boolean;
  creado_en: string;
};

/** Datos de la lección que ve cualquiera en el temario. */
export type Leccion = {
  id: string;
  modulo_id: string;
  curso_id: string;
  titulo: string;
  tipo: TipoLeccion;
  duracion_min: number | null;
  vista_previa: boolean;
  orden: number;
};

export type Modulo = { id: string; curso_id: string; titulo: string; orden: number; lecciones: Leccion[] };
export type CursoConTemario = Curso & { modulos: Modulo[] };

export type Recurso = { id: string; leccion_id: string; nombre: string; archivo_path: string | null; enlace: string | null };

/** Respuesta de las acciones de formulario. */
export type Estado = { error?: string; ok?: string };

export const SELECT_CURSO =
  "id, slug, titulo, resumen, descripcion, tema, nivel, duracion_texto, portada_path, estado, destacado, creado_en";
export const SELECT_LECCION = "id, modulo_id, curso_id, titulo, tipo, duracion_min, vista_previa, orden";
export const SELECT_TEMARIO = `${SELECT_CURSO}, modulos:aca_modulos(id, curso_id, titulo, orden, lecciones:aca_lecciones(${SELECT_LECCION}))`;

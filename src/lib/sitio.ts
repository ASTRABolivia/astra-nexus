/** Dirección pública de ASTRA Academy, sin "/" final. Se usa en los enlaces de los correos. */
export function urlSitio() {
  const porDefecto = process.env.NODE_ENV === "development" ? "http://localhost:3001/academy" : "https://astrabolivia.org/academy";
  return (process.env.URL_SITIO ?? porDefecto).replace(/\/$/, "");
}

/** Portal del equipo (gestión de cursos en su pestaña de cursos en línea). */
export function urlGerencia() {
  const porDefecto = process.env.NODE_ENV === "development" ? "http://localhost:3000/gerencia" : "https://astrabolivia.org/gerencia";
  return (process.env.URL_GERENCIA ?? porDefecto).replace(/\/$/, "");
}

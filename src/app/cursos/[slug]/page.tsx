import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonAccion } from "@/components/formulario";
import { Contenido } from "@/components/contenido";
import { Portada } from "@/components/portada";
import { Barra, Estrellas, botonDorado } from "@/components/ui";
import { inscribirse } from "@/lib/acciones/estudiante";
import { leccionesEnOrden, obtenerCursoPorSlug } from "@/lib/cursos";
import { obtenerSesion } from "@/lib/sesion";
import { tema, textoNivel, textoTipo } from "@/lib/temas";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const datos = await obtenerCursoPorSlug((await params).slug);
  if (!datos) return {};
  const { curso } = datos;
  return {
    title: curso.titulo,
    description: curso.resumen,
    alternates: { canonical: `cursos/${curso.slug}` },
    openGraph: { title: curso.titulo, description: curso.resumen, url: `cursos/${curso.slug}` },
    // Solo se indexan los cursos publicados.
    robots: { index: curso.estado === "publicado", follow: true },
  };
}

export default async function PaginaCurso({ params }: Props) {
  const { slug } = await params;
  const datos = await obtenerCursoPorSlug(slug);
  if (!datos) notFound();
  const { curso, inscrito, gestiona, hechas, total, avance } = datos;
  const { user } = await obtenerSesion();

  const lecciones = leccionesEnOrden(curso);
  const siguiente = lecciones.find((l) => !hechas.has(l.id)) ?? lecciones[0];
  const minutos = lecciones.reduce((s, l) => s + (l.duracion_min ?? 0), 0);
  const puedeVer = (vistaPrevia: boolean) => inscrito || vistaPrevia || gestiona;
  const publicado = curso.estado === "publicado";

  return (
    <main>
      <section className="relative overflow-hidden bg-noche px-4 py-12 sm:px-8 sm:py-16">
        <Estrellas />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-10">
          <div className="min-w-0 flex-[999_1_520px]">
            {(curso.estado === "borrador" || curso.estado === "revision") && (
              <span className="mb-4 inline-flex rounded-full bg-rojo px-3 py-1 text-xs font-bold text-white">
                {curso.estado === "borrador" ? "Borrador" : "En revisión"}: solo lo ve el equipo del curso
              </span>
            )}
            {curso.estado === "archivado" && (
              <span className="mb-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">Curso archivado: ya no recibe inscripciones</span>
            )}
            <p className="text-sm font-semibold tracking-wide text-dorado uppercase">{tema(curso.tema).nombre}</p>
            <h1 className="titulo-astra mt-3 text-3xl !text-white sm:text-5xl">{curso.titulo}</h1>
            {curso.resumen && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-claro">{curso.resumen}</p>}
            <div className="mt-6 flex flex-wrap gap-2 text-sm text-white">
              {[curso.duracion_texto, `Nivel ${textoNivel(curso.nivel).toLowerCase()}`, `${total} ${total === 1 ? "lección" : "lecciones"}`, minutos ? `${minutos} min de video y lectura` : "", "Gratis"]
                .filter(Boolean)
                .map((t) => (
                  <span key={t} className="rounded-full bg-white/10 px-3.5 py-1.5">{t}</span>
                ))}
            </div>
            <div className="mt-8 max-w-md">
              {inscrito ? (
                <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                  <p className="mb-3 text-sm text-claro">Tu avance</p>
                  <Barra valor={avance} oscuro />
                  {siguiente && (
                    <Link href={`/cursos/${curso.slug}/${siguiente.id}`} className={`${botonDorado} mt-5`}>
                      {hechas.size ? "Continuar curso" : "Empezar curso"} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              ) : publicado ? (
                <BotonAccion accion={inscribirse.bind(null, curso.id, curso.slug, lecciones[0]?.id ?? null)} variante="dorado" pendiente="Inscribiendo…">
                  {user ? "Inscribirme gratis" : "Crear cuenta e inscribirme"} <span aria-hidden="true">→</span>
                </BotonAccion>
              ) : null}
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_340px] overflow-hidden rounded-3xl ring-1 ring-white/10">
            <Portada curso={curso} className="aspect-[4/3] h-auto" />
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-6xl flex-wrap gap-10 px-4 pt-12 sm:px-8">
        {curso.descripcion && (
          <section className="min-w-0 flex-[1_1_380px]">
            <h2 className="titulo-astra mb-5 text-2xl">Sobre el curso</h2>
            <Contenido texto={curso.descripcion} />
          </section>
        )}
        <section className="min-w-0 flex-[1_1_420px]" aria-labelledby="temario">
          <h2 id="temario" className="titulo-astra mb-5 text-2xl">Temario</h2>
          {curso.modulos.length === 0 && <p className="text-gris">El temario se publicará pronto.</p>}
          <ol className="flex flex-col gap-4">
            {curso.modulos.map((m, i) => (
              <li key={m.id} className="overflow-hidden rounded-2xl bg-white ring-1 ring-linea">
                <p className="bg-noche px-5 py-3 text-sm font-semibold text-white">
                  <span className="text-dorado">Módulo {i + 1} · </span>{m.titulo}
                </p>
                <ul className="divide-y divide-linea">
                  {m.lecciones.map((l) => {
                    const hecha = hechas.has(l.id);
                    const fila = (
                      <>
                        <span
                          className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                            hecha ? "bg-noche text-dorado" : "ring-2 ring-linea"
                          }`}
                          aria-label={hecha ? "Completada" : undefined}
                        >
                          {hecha ? "✓" : ""}
                        </span>
                        <span className="min-w-0 flex-1">{l.titulo}</span>
                        {l.vista_previa && !inscrito && <span className="rounded-full bg-[#fdf1d9] px-2 py-0.5 text-xs font-semibold text-noche">Vista previa</span>}
                        <span className="text-xs text-gris">{l.duracion_min ? `${l.duracion_min} min` : textoTipo(l.tipo)}</span>
                      </>
                    );
                    return (
                      <li key={l.id}>
                        {puedeVer(l.vista_previa) ? (
                          <Link href={`/cursos/${curso.slug}/${l.id}`} className="flex min-h-12 items-center gap-3 px-5 py-2.5 text-sm hover:bg-fondo">{fila}</Link>
                        ) : (
                          <div className="flex min-h-12 items-center gap-3 px-5 py-2.5 text-sm text-gris">{fila}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}

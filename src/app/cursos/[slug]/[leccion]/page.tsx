import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BotonAccion } from "@/components/formulario";
import { Contenido } from "@/components/contenido";
import { Barra, Pastilla, botonRojo, botonSecundario } from "@/components/ui";
import { marcarLeccion } from "@/lib/acciones/estudiante";
import { leccionesEnOrden, obtenerCursoPorSlug } from "@/lib/cursos";
import { obtenerSesion } from "@/lib/sesion";
import { textoTipo } from "@/lib/temas";
import type { Recurso } from "@/lib/tipos";
import { idYoutube } from "@/lib/youtube";
import { ReproductorYoutube } from "@/components/reproductor-youtube";

type Props = { params: Promise<{ slug: string; leccion: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, leccion } = await params;
  const datos = await obtenerCursoPorSlug(slug);
  const l = datos && leccionesEnOrden(datos.curso).find((x) => x.id === leccion);
  return l ? { title: `${l.titulo} · ${datos.curso.titulo}`, robots: { index: false } } : { robots: { index: false } };
}

export default async function Aula({ params }: Props) {
  const { slug, leccion: leccionId } = await params;
  const datos = await obtenerCursoPorSlug(slug);
  if (!datos) notFound();
  const { curso, inscrito, gestiona, hechas, total, avance } = datos;
  const { supabase, user } = await obtenerSesion();

  const lecciones = leccionesEnOrden(curso);
  const i = lecciones.findIndex((l) => l.id === leccionId);
  if (i < 0) notFound();
  const leccion = lecciones[i];
  const docente = gestiona;
  if (!inscrito && !leccion.vista_previa && !docente) {
    redirect(user ? `/cursos/${slug}` : `/entrar?volver=${encodeURIComponent(`/cursos/${slug}/${leccionId}`)}`);
  }
  const modulo = curso.modulos.findIndex((m) => m.id === leccion.modulo_id);
  const anterior = lecciones[i - 1];
  const siguiente = lecciones[i + 1];
  const hecha = hechas.has(leccion.id);

  // Materiales: los archivos se abren con un enlace temporal (1 hora) que solo obtiene quien está inscrito.
  // Texto y video: la base solo los entrega a inscritos (o a todos, si es vista previa).
  const [{ data: contenido }, { data: recursosDatos }] = await Promise.all([
    supabase.from("nx_lecciones_contenido").select("texto, youtube_url").eq("leccion_id", leccion.id).maybeSingle(),
    supabase.from("nx_recursos").select("id, leccion_id, nombre, archivo_path, enlace").eq("leccion_id", leccion.id).order("creado_en"),
  ]);
  const recursos = await Promise.all(
    ((recursosDatos ?? []) as Recurso[]).map(async (r) => {
      if (r.enlace) return { ...r, url: r.enlace };
      const { data } = await supabase.storage.from("nexus-materiales").createSignedUrl(r.archivo_path!, 3600);
      return { ...r, url: data?.signedUrl ?? null };
    }),
  );
  const video = idYoutube(contenido?.youtube_url);
  const texto = contenido?.texto ?? "";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <nav aria-label="Ruta" className="mb-5 text-sm text-gris">
        <Link href={`/cursos/${slug}`} className="font-semibold text-rojo hover:underline">{curso.titulo}</Link>
        <span aria-hidden="true"> / </span>
        <span>Módulo {modulo + 1}</span>
      </nav>
      <div className="flex flex-wrap items-start gap-6">
        <article className="min-w-0 flex-[999_1_640px]">
          {video && (
            <ReproductorYoutube id={video} titulo={leccion.titulo} alTerminar={inscrito && !hecha ? marcarLeccion.bind(null, leccion.id, true) : undefined} />
          )}
          {!video && leccion.tipo === "video" && (
            <div className="grid aspect-video place-items-center rounded-2xl bg-noche px-6 text-center text-sm text-claro">El video de esta lección se publicará pronto.</div>
          )}
          <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
            <div>
              <Pastilla>Módulo {modulo + 1} · Lección {i + 1} de {total} · {textoTipo(leccion.tipo)}</Pastilla>
              <h1 className="titulo-astra mt-4 text-3xl sm:text-4xl">{leccion.titulo}</h1>
            </div>
            {inscrito && (
              <BotonAccion accion={marcarLeccion.bind(null, leccion.id, !hecha)} variante={hecha ? "secundario" : "primario"} pendiente="Guardando…">
                {hecha ? "✓ Completada · desmarcar" : "Marcar como completada"}
              </BotonAccion>
            )}
          </div>

          {texto && (
            <div className="mt-7">
              <Contenido texto={texto} />
            </div>
          )}

          {recursos.length > 0 && (
            <section className="mt-9 max-w-3xl">
              <h2 className="titulo-astra mb-3 text-sm tracking-wide">Materiales</h2>
              <ul className="flex flex-col gap-2.5">
                {recursos.map((r) => (
                  <li key={r.id} className="flex items-center gap-3.5 rounded-2xl bg-white px-5 py-3.5 ring-1 ring-linea">
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b5403a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {r.enlace ? <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /> : <><path d="M14 3H6v18h12V7z" /><path d="M14 3v4h4" /></>}
                    </svg>
                    <span className="min-w-0 flex-1 font-semibold">{r.nombre}</span>
                    {r.url ? (
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold">
                        {r.enlace ? "Abrir" : "Descargar"}
                      </a>
                    ) : (
                      <span className="text-xs text-gris">Inscríbete para descargarlo</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-linea pt-6">
            {anterior ? (
              <Link href={`/cursos/${slug}/${anterior.id}`} className={botonSecundario}>← Lección anterior</Link>
            ) : <span />}
            {siguiente ? (
              <Link href={`/cursos/${slug}/${siguiente.id}`} className={botonRojo}>
                Siguiente: {siguiente.titulo} <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <Link href={`/cursos/${slug}`} className={botonRojo}>Volver al curso</Link>
            )}
          </div>
        </article>

        <aside aria-label="Temario del curso" className="min-w-0 flex-[1_1_320px] overflow-hidden rounded-2xl bg-white ring-1 ring-linea lg:sticky lg:top-6">
          <div className="bg-noche px-5 py-4">
            <p className="titulo-astra text-sm !text-white">Temario</p>
            {inscrito && (
              <div className="mt-3">
                <Barra valor={avance} oscuro />
                <p className="mt-1.5 text-xs text-dorado">{hechas.size} de {total} lecciones completadas</p>
              </div>
            )}
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {curso.modulos.map((m, mi) => (
              <div key={m.id} className="border-t border-linea px-5 pt-4 pb-2 first:border-t-0">
                <p className="text-xs font-bold tracking-wide text-gris uppercase">Módulo {mi + 1} · {m.titulo}</p>
                <ul className="mt-2">
                  {m.lecciones.map((l) => {
                    const actual = l.id === leccion.id;
                    const ok = hechas.has(l.id);
                    const accesible = inscrito || l.vista_previa || docente;
                    const contenido = (
                      <>
                        <span className={`grid size-5.5 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${ok ? "bg-noche text-dorado" : actual ? "ring-2 ring-rojo" : "ring-2 ring-linea"}`}>
                          {ok ? "✓" : ""}
                        </span>
                        <span className="min-w-0 flex-1">{l.titulo}</span>
                      </>
                    );
                    const clase = `-mx-2.5 flex min-h-10 items-center gap-3 rounded-xl px-2.5 py-2 text-sm ${actual ? "bg-[#fdf1d9] font-semibold" : ""}`;
                    return (
                      <li key={l.id}>
                        {accesible ? (
                          <Link href={`/cursos/${slug}/${l.id}`} aria-current={actual ? "page" : undefined} className={`${clase} hover:bg-fondo`}>{contenido}</Link>
                        ) : (
                          <span className={`${clase} text-gris`}>{contenido}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}

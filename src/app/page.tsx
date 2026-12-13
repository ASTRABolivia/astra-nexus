import Link from "next/link";
import Image from "next/image";
import { Vacio } from "@/components/ui";
import isotipo from "../../public/academy-isotipo.png";
import { TarjetaCurso } from "@/components/tarjeta-curso";
import { obtenerSesion } from "@/lib/sesion";
import { TEMAS } from "@/lib/temas";
import { SELECT_CURSO, type Curso } from "@/lib/tipos";

export default async function Catalogo({ searchParams }: { searchParams: Promise<{ tema?: string; q?: string }> }) {
  const { tema: filtro, q } = await searchParams;
  const { supabase } = await obtenerSesion();

  let consulta = supabase
    .from("nx_cursos")
    .select(`${SELECT_CURSO}, lecciones:nx_lecciones(count)`)
    .eq("estado", "publicado")
    .order("destacado", { ascending: false })
    .order("creado_en", { ascending: false });
  if (filtro) consulta = consulta.eq("tema", filtro);
  const busqueda = (q ?? "").trim().slice(0, 80);
  if (busqueda) {
    const limpio = busqueda.replace(/[%_,().*]/g, " ");
    consulta = consulta.or(`titulo.ilike.%${limpio}%,resumen.ilike.%${limpio}%`);
  }
  const { data } = await consulta;
  const cursos = (data ?? []) as unknown as (Curso & { lecciones: { count: number }[] })[];
  const temasUsados = filtro ? TEMAS : TEMAS.filter((t) => cursos.some((c) => c.tema === t.clave));

  const chip = (activo: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition ${
      activo ? "bg-noche text-verde" : "bg-white text-noche ring-1 ring-linea hover:ring-noche"
    }`;

  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-b from-cielo to-fondo px-4 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20">
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 size-[28rem] rounded-full border-[14px] border-verde/15" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-10">
          <div className="min-w-0 flex-[999_1_520px]">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pr-4 pl-2 ring-1 ring-linea">
              <span aria-hidden="true" className="flex h-1.5 w-8 overflow-hidden rounded">
                <span className="flex-1 bg-[#d52b1e]" />
                <span className="flex-1 bg-[#f9e300]" />
                <span className="flex-1 bg-[#007934]" />
              </span>
              <span className="text-sm font-medium text-noche">Formación STEM y aeroespacial · Hecho en Bolivia</span>
            </div>
            <h1 className="titulo-astra mt-6 max-w-3xl text-4xl sm:text-6xl">
              La ciencia del espacio, <span className="text-verde-oscuro">al alcance de todos</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-gris">
              Cursos de astronomía, cohetería y ciencias del espacio de ASTRA Academy: en línea a tu ritmo, o presenciales en tu colegio.
            </p>
            <form role="search" action="/academy" className="mt-8 flex max-w-xl flex-wrap gap-2.5">
              <label htmlFor="q" className="sr-only">Buscar cursos</label>
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={busqueda}
                placeholder="¿Qué quieres aprender? Ej.: la Luna"
                className="h-13 min-w-0 flex-1 basis-64 rounded-full border-0 bg-white px-5 text-base text-noche shadow-sm ring-1 ring-linea placeholder:text-slate-400 focus:ring-2 focus:ring-verde focus:outline-none"
              />
              <button className="h-13 rounded-full bg-noche px-7 text-base font-bold text-white hover:bg-noche-suave">Buscar</button>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/inscripcion" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-verde px-5 text-sm font-bold text-noche hover:bg-[#5cc2ab]">
                Inscríbete <span aria-hidden="true">→</span>
              </Link>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gris">
                {["Gratis para empezar", "En español, desde Bolivia", "A tu ritmo"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="font-bold text-verde-oscuro">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mx-auto w-64 flex-[1_1_256px] sm:w-80 lg:max-w-sm">
            <Image src={isotipo} alt="Isotipo de ASTRA Academy" priority className="h-auto w-full drop-shadow-sm" />
          </div>
        </div>
      </section>

      <section id="cursos" className="mx-auto max-w-6xl scroll-mt-6 px-4 pt-14 sm:px-8">
        <span className="inline-flex rounded-full bg-noche px-3.5 py-1 text-xs font-medium text-verde">Catálogo</span>
        <h2 className="titulo-astra mt-4 text-3xl sm:text-4xl">Explora los cursos</h2>
        <p className="mt-2 text-base font-medium text-rojo">Del cielo nocturno a la ingeniería de cohetes</p>

        {temasUsados.length > 1 && (
          <nav aria-label="Filtrar por tema" className="mt-7 flex flex-wrap gap-2">
            <Link href="/#cursos" className={chip(!filtro)} aria-current={!filtro ? "page" : undefined}>Todos</Link>
            {temasUsados.map((t) => (
              <Link key={t.clave} href={`/?tema=${t.clave}#cursos`} className={chip(filtro === t.clave)} aria-current={filtro === t.clave ? "page" : undefined}>
                {t.nombre}
              </Link>
            ))}
          </nav>
        )}

        {busqueda && (
          <p className="mt-6 text-sm text-gris">
            Resultados para “{busqueda}” · <Link href="/#cursos" className="font-semibold text-rojo hover:underline">ver todos</Link>
          </p>
        )}

        <div className="mt-6">
          {cursos.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cursos.map((c) => (
                <TarjetaCurso key={c.id} curso={c} lecciones={c.lecciones?.[0]?.count ?? 0} />
              ))}
            </div>
          ) : (
            <Vacio>{busqueda || filtro ? "No encontramos cursos con ese filtro." : "Muy pronto publicaremos los primeros cursos."}</Vacio>
          )}
        </div>
      </section>

      <section aria-labelledby="como-funciona" className="mx-auto max-w-6xl px-4 pt-16 sm:px-8">
        <div className="rounded-3xl bg-white p-7 ring-1 ring-linea sm:p-9">
          <h2 id="como-funciona" className="titulo-astra text-2xl sm:text-3xl">Cómo funciona</h2>
          <ol className="mt-7 grid gap-x-7 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Crea tu cuenta", "Es gratis y solo necesitas un correo."],
              ["Elige tu curso", "Astronomía, cohetería, ciencias planetarias y más."],
              ["Aprende a tu ritmo", "Videos cortos y lecturas que puedes ver cuando quieras."],
              ["Sigue tu avance", "Cada lección completada suma en tu progreso."],
            ].map(([titulo, texto], i) => (
              <li key={titulo}>
                <p className="text-3xl font-black text-rojo">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1.5 text-base font-bold text-noche">{titulo}</p>
                <p className="mt-1 text-sm leading-relaxed text-gris">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

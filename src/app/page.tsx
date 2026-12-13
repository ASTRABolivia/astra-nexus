import Link from "next/link";
import { Andes, Estrellas, Vacio } from "@/components/ui";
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
  const destacado = !filtro && !busqueda ? cursos.find((c) => c.destacado) : undefined;

  const chip = (activo: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition ${
      activo ? "bg-noche text-dorado" : "bg-white text-noche ring-1 ring-linea hover:ring-noche"
    }`;

  return (
    <main>
      <section className="relative overflow-hidden bg-noche px-4 pt-14 pb-36 sm:px-8 sm:pt-20 sm:pb-44">
        <Estrellas />
        <Andes />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-12">
          <div className="min-w-0 flex-[999_1_520px]">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 py-1.5 pr-4 pl-2">
            <span aria-hidden="true" className="flex h-1.5 w-8 overflow-hidden rounded">
              <span className="flex-1 bg-[#d52b1e]" />
              <span className="flex-1 bg-[#f9e300]" />
              <span className="flex-1 bg-[#007934]" />
            </span>
            <span className="text-sm font-medium text-dorado">Divulgación científica en línea · Hecho en Bolivia</span>
          </div>
          <h1 className="titulo-astra mt-6 max-w-3xl text-4xl !text-white sm:text-6xl">
            La ciencia del espacio, <span className="text-dorado">al alcance de todos</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-claro">
            Cursos en línea y gratuitos de astronomía, cohetería y ciencias planetarias creados por el equipo de ASTRA. Aprende a tu ritmo y a tu tiempo.
          </p>
          <form role="search" action="/nexus" className="mt-8 flex max-w-xl flex-wrap gap-2.5">
            <label htmlFor="q" className="sr-only">Buscar cursos</label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={busqueda}
              placeholder="¿Qué quieres aprender? Ej.: la Luna"
              className="h-13 min-w-0 flex-1 basis-64 rounded-full border-0 bg-white px-5 text-base text-noche placeholder:text-slate-400 focus:ring-2 focus:ring-dorado focus:outline-none"
            />
            <button className="h-13 rounded-full bg-rojo px-7 text-base font-bold text-white hover:bg-[#9a352f]">Buscar</button>
          </form>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-claro">
            {["Cursos gratuitos para empezar", "En español, desde Bolivia", "Aprende a tu ritmo"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden="true" className="text-dorado">✓</span>
                {t}
              </li>
            ))}
          </ul>
          </div>
          {destacado && (
            <div className="min-w-0 flex-[1_1_340px] lg:max-w-sm">
              <p className="mb-3 text-xs font-bold tracking-[0.15em] text-dorado uppercase">Curso destacado</p>
              <TarjetaCurso curso={destacado} lecciones={destacado.lecciones?.[0]?.count ?? 0} />
            </div>
          )}
        </div>
      </section>

      <section id="cursos" className="mx-auto max-w-6xl scroll-mt-6 px-4 pt-14 sm:px-8">
        <span className="inline-flex rounded-full bg-noche px-3.5 py-1 text-xs font-medium text-dorado">Catálogo</span>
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

      <section aria-labelledby="presencial" className="mx-auto max-w-6xl px-4 pt-16 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-rojo p-8 text-white sm:p-11">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 id="presencial" className="titulo-astra text-2xl !text-white sm:text-3xl">Clases presenciales con ASTRA Academy</h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#fbe3df]">
              Talleres de cohetería, astronomía y ciencia para niños, jóvenes y adultos, con los mentores de ASTRA. Inscríbete y te confirmamos el grupo por WhatsApp.
            </p>
          </div>
          <Link href="/inscripcion" className="inline-flex min-h-12 items-center rounded-full bg-white px-6 text-base font-bold text-noche hover:bg-dorado">
            Inscribirme
          </Link>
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

import Link from "next/link";
import Image from "next/image";
import { Vacio } from "@/components/ui";
import isotipoClaro from "../../public/academy-isotipo-claro.png";
import isotipo from "../../public/academy-isotipo.png";
import { TarjetaCurso } from "@/components/tarjeta-curso";
import { obtenerSesion } from "@/lib/sesion";
import { gruposAbiertos } from "@/lib/inscripcion";
import { esAstraHouse } from "@/lib/inscripcion-opciones";
import { TEMAS } from "@/lib/temas";
import { SELECT_CURSO, type Curso } from "@/lib/tipos";

/* Estética de ASTRA World (cielo nocturno, brillos, árbol de componentes, tarjetas con estado)
   con los colores del isotipo de Academy: azul noche, verde y rojo. */

const ICONOS = {
  modular: "M4 5h16v12H4zM8 21h8M12 17v4M8 9h8M8 13h5",
  taller: "M12 3 2 8l10 5 10-5-10-5Zm-6 7.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5",
  casa: "M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6",
  video: "M4 6h11v12H4zM15 10l5-3v10l-5-3",
  avance: "M4 20V10m6 10V4m6 16v-7m4 7H2",
  cuenta: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
};

function Icono({ d, className = "h-6 w-6" }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Check() {
  return (
    <svg className="mt-0.5 h-4 w-4 shrink-0 text-verde-oscuro" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 5 5L20 7" />
    </svg>
  );
}

function Flecha() {
  return (
    <svg className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12l-7.5 7.5M21 12H3" />
    </svg>
  );
}

export default async function Catalogo({ searchParams }: { searchParams: Promise<{ tema?: string; q?: string }> }) {
  const { tema: filtro, q } = await searchParams;
  const { supabase, user } = await obtenerSesion();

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
  const [{ data }, { count: totalCursos }, grupos] = await Promise.all([
    consulta,
    supabase.from("nx_cursos").select("id", { count: "exact", head: true }).eq("estado", "publicado"),
    gruposAbiertos(),
  ]);
  const cursos = (data ?? []) as unknown as (Curso & { lecciones: { count: number }[] })[];
  const temasUsados = filtro ? TEMAS : TEMAS.filter((t) => cursos.some((c) => c.tema === t.clave));

  // Cifras reales: salen de la base, no son estimaciones.
  const colegios = [...new Set(grupos.map((g) => g.colegio).filter((c) => c && !esAstraHouse(c)))].sort((a, b) => a.localeCompare(b, "es"));
  const modulares = grupos.filter((g) => g.tipo === "modular").length;
  const talleres = grupos.filter((g) => g.tipo === "taller").length;
  const enLinea = totalCursos ?? 0;
  const cifras = [
    { valor: String(grupos.length), etiqueta: "Horarios presenciales abiertos" },
    { valor: String(colegios.length), etiqueta: colegios.length === 1 ? "Colegio con ASTRA" : "Colegios con ASTRA" },
    // Sin cursos publicados todavía: "Pronto" en vez de un 0.
    { valor: enLinea ? String(enLinea) : "Pronto", etiqueta: enLinea === 1 ? "Curso en línea" : "Cursos en línea" },
    { valor: "Gratis", etiqueta: "Para empezar en línea" },
  ];

  const caminos = [
    {
      id: "presencial",
      lema: "Aprende con un mentor de ASTRA",
      nombre: "Clases presenciales",
      programas: [
        { t: "Cursos modulares", activo: modulares > 0 },
        { t: "Talleres por edades", activo: talleres > 0 },
        { t: "ASTRA House", activo: true },
      ],
    },
    {
      id: "cursos",
      lema: "Aprende a tu ritmo, desde donde estés",
      nombre: "Cursos en línea",
      programas: [
        { t: "Catálogo de cursos", activo: enLinea > 0 },
        { t: "Videos y lecturas cortas", activo: enLinea > 0 },
        { t: "Seguimiento de tu avance", activo: true },
      ],
    },
  ];

  const presenciales = [
    {
      titulo: "Cursos modulares",
      icono: ICONOS.modular,
      resumen: "Clases por módulos durante el año, en tu colegio y con tu grupo de curso.",
      puntos: ["De 1° de primaria a 6° de secundaria", "Grupos por nivel de dos cursos", "Un mentor de ASTRA a cargo"],
      activo: modulares > 0,
    },
    {
      titulo: "Talleres",
      icono: ICONOS.taller,
      resumen: "Talleres por edades (de verano, temáticos…), en tu colegio o abiertos a todos.",
      puntos: ["Por rango de edad", "Con fecha de inicio y de fin", "Cohetería, astronomía y más"],
      activo: talleres > 0,
    },
    {
      titulo: "ASTRA House",
      icono: ICONOS.casa,
      resumen: "Si tu colegio todavía no tiene clases con ASTRA, estudias en nuestras oficinas.",
      puntos: ["Elige “Otro colegio” al inscribirte", "Mismo nivel y mismos contenidos", "Ves los horarios de tu nivel"],
      activo: true,
    },
  ];

  const chip = (activo: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition ${
      activo ? "border-noche bg-noche text-verde" : "border-linea bg-white text-gris hover:border-verde"
    }`;

  return (
    <main>
      {/* PORTADA */}
      <section className="relative overflow-hidden bg-[#070b18] pt-16 pb-20 text-white lg:pt-24 lg:pb-28">
        <div aria-hidden className="estrellas pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-verde/20 blur-[140px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-40 h-[520px] w-[520px] rounded-full bg-rojo/20 blur-[140px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-verde/30 bg-verde/10 px-4 py-1.5 text-xs font-bold tracking-widest text-[#9fe0d1] uppercase">
              <span className="h-2 w-2 rounded-full bg-verde shadow-[0_0_8px_#44ae97]" />
              Programa · ASTRA Bolivia
            </span>
            <h1 className="mt-6 text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              ASTRA <span className="bg-gradient-to-r from-[#7fd6c2] via-verde to-[#2f8a76] bg-clip-text text-transparent">Academy</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-slate-300 lg:mx-0">
              La ciencia del espacio, al alcance de todos: cursos de astronomía, cohetería y ciencias del espacio, presenciales en tu colegio o en línea a
              tu ritmo.
            </p>

            <form role="search" action="/academy#cursos" className="mx-auto mt-8 flex max-w-xl flex-wrap gap-2.5 lg:mx-0">
              <label htmlFor="q" className="sr-only">Buscar cursos</label>
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={busqueda}
                placeholder="¿Qué quieres aprender? Ej.: la Luna"
                className="h-13 min-w-0 flex-1 basis-64 rounded-full border border-white/15 bg-white/10 px-5 text-base text-white backdrop-blur placeholder:text-slate-400 focus:border-verde focus:ring-2 focus:ring-verde/40 focus:outline-none"
              />
              <button className="h-13 rounded-full bg-white px-7 text-base font-bold text-noche transition hover:bg-[#d8f1eb]">Buscar</button>
            </form>

            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="/inscripcion"
                className="group inline-flex items-center rounded-full bg-verde px-6 py-3 text-sm font-bold text-noche shadow-lg shadow-verde/20 transition hover:bg-[#5cc2ab]"
              >
                Inscríbete
                <Flecha />
              </Link>
              <a
                href="#caminos"
                className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/10"
              >
                Conoce el programa
              </a>
            </div>
          </div>

          <div className="flex justify-center">
            <Image
              src={isotipoClaro}
              alt="Isotipo de ASTRA Academy"
              priority
              className="logo-flota h-auto w-56 drop-shadow-[0_20px_60px_rgba(68,174,151,0.3)] sm:w-72 lg:w-full lg:max-w-sm"
            />
          </div>
        </div>

        {/* Cifras (salen de la base: grupos abiertos y cursos publicados) */}
        <div className="relative mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:mt-20 lg:px-8">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
            {cifras.map((c) => (
              <div key={c.etiqueta} className="flex flex-col-reverse bg-[#0b1226]/90 px-5 py-6 text-center">
                <dt className="mt-1 text-xs font-medium tracking-wide text-slate-400 uppercase">{c.etiqueta}</dt>
                <dd className="text-3xl font-extrabold text-verde sm:text-4xl">{c.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ESTRUCTURA: Academy y sus dos caminos */}
      <section id="caminos" className="scroll-mt-36 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-noche sm:text-4xl">Dos caminos, un mismo destino</h2>
            <p className="mt-4 text-gris">
              ASTRA Academy tiene dos formas de aprender: <strong className="text-noche">clases presenciales</strong> con un mentor de ASTRA, y{" "}
              <strong className="text-noche">cursos en línea</strong> para avanzar a tu ritmo.
            </p>
          </div>

          <div className="mt-12">
            <div className="mx-auto flex w-fit items-center gap-3 rounded-full border border-verde/30 bg-cielo py-2 pr-6 pl-2">
              <Image src={isotipo} alt="" className="h-10 w-auto" />
              <span className="text-lg font-extrabold text-noche">ASTRA Academy</span>
            </div>
            <div className="ramas mt-8 grid gap-6 md:grid-cols-2">
              {caminos.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="group block rounded-2xl border border-linea bg-fondo p-6 transition hover:-translate-y-1 hover:border-verde hover:bg-white hover:shadow-lg"
                >
                  <p className="text-xs font-bold tracking-widest text-verde-oscuro uppercase">{c.lema}</p>
                  <h3 className="mt-2 text-2xl font-extrabold text-noche">{c.nombre}</h3>
                  <ul className="mt-4 space-y-2">
                    {c.programas.map((p) => (
                      <li key={p.t} className="flex items-center gap-2 text-sm text-gris">
                        <span className={`h-1.5 w-1.5 rounded-full ${p.activo ? "bg-verde" : "bg-slate-300"}`} />
                        {p.t}
                        {!p.activo && <span className="text-xs text-slate-400">· Próximamente</span>}
                      </li>
                    ))}
                  </ul>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CAMINO 1: PRESENCIAL */}
      <section id="presencial" className="scroll-mt-36 bg-fondo py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold tracking-widest text-verde-oscuro uppercase">Camino 1</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-noche sm:text-4xl">Clases presenciales</h2>
            </div>
            <p className="max-w-md text-gris lg:text-right">
              Para estudiantes de colegio. Al inscribirte eliges tu colegio y tu curso, y ves solo los horarios que te corresponden.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {presenciales.map((p) => (
              <article
                key={p.titulo}
                className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition ${
                  p.activo ? "border-linea hover:border-verde hover:shadow-md" : "border-dashed border-slate-300 opacity-80"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${p.activo ? "bg-noche text-verde" : "bg-slate-100 text-slate-400"}`}
                  >
                    <Icono d={p.icono} />
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                      p.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-100 text-slate-500 ring-slate-200"
                    }`}
                  >
                    {p.activo ? "Inscripciones abiertas" : "Próximamente"}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-extrabold text-noche">{p.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gris">{p.resumen}</p>
                <ul className="mt-4 space-y-1.5">
                  {p.puntos.map((punto) => (
                    <li key={punto} className="flex gap-2 text-sm text-gris">
                      <Check />
                      {punto}
                    </li>
                  ))}
                </ul>
                {p.activo && (
                  <Link href="/inscripcion" className="group mt-auto inline-flex items-center pt-6 text-sm font-bold text-verde-oscuro transition hover:text-noche">
                    Inscribirme
                    <Flecha />
                  </Link>
                )}
              </article>
            ))}
          </div>

          {colegios.length > 0 && (
            <div className="mt-10 rounded-2xl border border-linea bg-white p-6">
              <p className="text-sm font-bold text-noche">Colegios con horarios abiertos</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {colegios.map((c) => (
                  <li key={c} className="rounded-full bg-cielo px-3.5 py-1.5 text-sm font-medium text-noche">{c}</li>
                ))}
                <li className="rounded-full border border-dashed border-verde px-3.5 py-1.5 text-sm font-medium text-verde-oscuro">
                  ¿Otro colegio? Estudia en ASTRA House
                </li>
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* CAMINO 2: EN LÍNEA (catálogo) */}
      <section id="cursos" className="scroll-mt-36 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold tracking-widest text-verde-oscuro uppercase">Camino 2</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-noche sm:text-4xl">Cursos en línea</h2>
            </div>
            <p className="max-w-md text-gris lg:text-right">Del cielo nocturno a la ingeniería de cohetes. Crea tu cuenta gratis y avanza a tu ritmo.</p>
          </div>

          {temasUsados.length > 1 && (
            <nav aria-label="Filtrar por tema" className="mt-8 flex flex-wrap gap-2">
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

          <div className="mt-8">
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
        </div>
      </section>

      {/* CÓMO FUNCIONA (banda oscura) */}
      <section aria-labelledby="como-funciona" className="relative overflow-hidden bg-[#070b18] py-20 text-white lg:py-24">
        <div aria-hidden className="estrellas pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="como-funciona" className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Cómo funcionan los cursos en línea</h2>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Crea tu cuenta", "Es gratis y solo necesitas un correo.", ICONOS.cuenta],
              ["Elige tu curso", "Astronomía, cohetería, ciencias planetarias y más.", ICONOS.modular],
              ["Aprende a tu ritmo", "Videos cortos y lecturas que puedes ver cuando quieras.", ICONOS.video],
              ["Sigue tu avance", "Cada lección completada suma en tu progreso.", ICONOS.avance],
            ].map(([titulo, texto, icono], i) => (
              <li key={titulo} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <div className="flex items-center justify-between">
                  <span className="block h-1 w-10 rounded-full bg-verde" />
                  <span className="text-sm font-black text-[#e0484f]">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <span className="mt-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-verde">
                  <Icono d={icono} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-xl font-bold">{titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CIERRE */}
      <section className="bg-fondo py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-linea bg-white p-8 text-center shadow-sm sm:p-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-noche sm:text-4xl">Empieza tu misión</h2>
            <p className="mx-auto mt-3 max-w-xl text-gris">Inscríbete a una clase presencial o a los cursos en línea. Te toma menos de tres minutos.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/inscripcion" className="group inline-flex items-center rounded-full bg-noche px-6 py-3 text-sm font-bold text-white transition hover:bg-noche-suave">
                Inscribirme
                <Flecha />
              </Link>
              {user ? (
                <Link href="/mi-aprendizaje" className="inline-flex items-center rounded-full border border-linea px-6 py-3 text-sm font-bold text-noche transition hover:border-verde">
                  Mi aprendizaje
                </Link>
              ) : (
                <Link href="/registro" className="inline-flex items-center rounded-full border border-linea px-6 py-3 text-sm font-bold text-noche transition hover:border-verde">
                  Crear cuenta gratis
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

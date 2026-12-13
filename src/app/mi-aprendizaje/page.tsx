import type { Metadata } from "next";
import Link from "next/link";
import { TarjetaCurso } from "@/components/tarjeta-curso";
import { Titulo, Vacio, botonPrincipal } from "@/components/ui";
import { exigirSesion } from "@/lib/sesion";
import { SELECT_CURSO, type Curso } from "@/lib/tipos";

export const metadata: Metadata = { title: "Mi aprendizaje", robots: { index: false } };

export default async function MiAprendizaje() {
  const { supabase, user, nombre } = await exigirSesion("/mi-aprendizaje");
  // nx_avance: lecciones del curso y cuántas completé (la misma vista servirá para la app).
  const { data: av } = await supabase
    .from("nx_avance")
    .select("curso_id, inscrito_en, completado_en, lecciones, completadas")
    .eq("estudiante_id", user.id)
    .order("inscrito_en", { ascending: false });
  const avance = (av ?? []) as { curso_id: string; completado_en: string | null; lecciones: number; completadas: number }[];
  const { data: cursosData } = avance.length
    ? await supabase.from("nx_cursos").select(SELECT_CURSO).in("id", avance.map((a) => a.curso_id))
    : { data: [] };
  const porId = new Map(((cursosData ?? []) as Curso[]).map((c) => [c.id, c]));
  const cursos = avance.flatMap((a) => {
    const curso = porId.get(a.curso_id);
    if (!curso) return [];
    return [{ curso, terminado: !!a.completado_en, avance: a.lecciones ? Math.round((a.completadas / a.lecciones) * 100) : 0 }];
  });
  const enCurso = cursos.filter((c) => !c.terminado);
  const terminados = cursos.filter((c) => c.terminado);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <Titulo subtitulo={cursos.length ? "Tus cursos y tu avance" : "Todavía no te inscribiste en ningún curso"}>
        Hola, {nombre.split(" ")[0]}
      </Titulo>
      {cursos.length === 0 ? (
        <Vacio>
          Explora el catálogo y elige tu primer curso: todos son gratuitos.
          <br />
          <Link href="/#cursos" className={`${botonPrincipal} mt-5`}>Ver los cursos</Link>
        </Vacio>
      ) : (
        <>
          {enCurso.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {enCurso.map(({ curso, avance }) => <TarjetaCurso key={curso.id} curso={curso} avance={avance} />)}
            </div>
          )}
          {terminados.length > 0 && (
            <section className="mt-12">
              <h2 className="titulo-astra mb-4 text-sm tracking-wide">Cursos completados</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {terminados.map(({ curso, avance }) => <TarjetaCurso key={curso.id} curso={curso} avance={avance} />)}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}

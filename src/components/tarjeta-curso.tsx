import Link from "next/link";
import { Portada } from "./portada";
import { tema, textoNivel } from "@/lib/temas";
import type { Curso } from "@/lib/tipos";

export function TarjetaCurso({ curso, lecciones, avance }: { curso: Curso; lecciones?: number; avance?: number }) {
  return (
    <Link
      href={`/cursos/${curso.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-linea transition hover:ring-2 hover:ring-noche"
    >
      <div className="relative">
        <Portada curso={curso} />
        <span className="absolute top-3 left-3 rounded-full bg-noche/70 px-3 py-1 text-xs font-semibold text-white">
          {tema(curso.tema).nombre}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-lg leading-snug font-bold text-noche">{curso.titulo}</p>
        {curso.resumen && <p className="line-clamp-3 text-sm leading-relaxed text-gris">{curso.resumen}</p>}
        {avance !== undefined ? (
          <div className="mt-auto pt-3">
            <div className="h-2 overflow-hidden rounded-full bg-[#eceef4]">
              <div className="h-full rounded-full bg-noche" style={{ width: `${avance}%` }} />
            </div>
            <p className="mt-2 text-xs font-medium text-gris">{avance === 100 ? "Curso completado" : `${avance}% completado`}</p>
          </div>
        ) : (
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-linea pt-3 text-xs text-gris">
            {curso.duracion_texto && <span>{curso.duracion_texto}</span>}
            <span>Nivel {textoNivel(curso.nivel).toLowerCase()}</span>
            {lecciones !== undefined && <span>{lecciones} {lecciones === 1 ? "lección" : "lecciones"}</span>}
            <span className="ml-auto text-sm font-extrabold text-noche">Gratis</span>
          </div>
        )}
      </div>
    </Link>
  );
}

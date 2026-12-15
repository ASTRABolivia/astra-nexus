import Link from "next/link";
import { Marca } from "./marca";
import { obtenerSesion } from "@/lib/sesion";
import { urlGerencia } from "@/lib/sitio";

export async function Encabezado() {
  const { user, equipo, nombre } = await obtenerSesion();
  const corto = nombre.split(" ")[0];
  const enlace = "rounded-full px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white";
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070b18]/95 px-4 backdrop-blur sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <Link href="/" aria-label="ASTRA Academy, inicio">
          <Marca claro />
        </Link>
        <nav aria-label="Principal" className="order-3 flex w-full flex-wrap gap-1 sm:order-none sm:w-auto">
          <Link href="/#cursos" className={enlace}>Cursos</Link>
          <Link href="/inscripcion" className={enlace}>Inscripciones</Link>
          {user && <Link href="/mi-aprendizaje" className={enlace}>Mi aprendizaje</Link>}
          {/* El área Academy gestiona los cursos desde el portal interno. */}
          {equipo?.gestiona && <a href={`${urlGerencia()}/academy/virtual`} className={enlace}>Gestionar cursos ↗</a>}
        </nav>
        {user ? (
          <div className="flex items-center gap-2">
            <Link href="/cuenta" className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm font-medium text-white hover:bg-white/10">
              <span className="grid size-8 place-items-center rounded-full bg-verde text-xs font-bold text-noche uppercase">
                {corto.slice(0, 2)}
              </span>
              <span className="hidden sm:inline">{corto}</span>
            </Link>
            <form action="/academy/salir" method="post">
              <button className="rounded-full px-3 py-2 text-xs text-slate-300 ring-1 ring-white/20 hover:text-white">Salir</button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/entrar" className="rounded-full px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10">
              Entrar
            </Link>
            <Link href="/registro" className="rounded-full bg-verde px-5 py-2.5 text-sm font-bold text-noche hover:bg-[#5cc2ab]">
              Crear cuenta gratis
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

import Link from "next/link";
import { Marca } from "./marca";

export function Pie() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#070b18] px-4 py-10 text-claro sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-6">
        <div>
          <Marca claro />
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-claro">Formación STEM y educación aeroespacial para niños, jóvenes y adultos.</p>
        </div>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/#cursos" className="hover:text-white">Cursos</Link>
          <Link href="/inscripcion" className="hover:text-white">Inscripciones</Link>
          <a href="https://astrabolivia.org" className="hover:text-white">ASTRA Bolivia ↗</a>
        </nav>
      </div>
    </footer>
  );
}

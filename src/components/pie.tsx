import Image from "next/image";
import Link from "next/link";
import logo from "../../public/logo-astra.png";

export function Pie() {
  return (
    <footer className="mt-20 bg-noche px-4 py-10 text-claro sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-3">
          <Image src={logo} alt="" className="size-11" />
          <div>
            <p className="titulo-astra text-sm !text-white">ASTRA Bolivia</p>
            <p className="mt-1.5 text-xs text-dorado">Nexus · Cursos de ciencia del espacio</p>
          </div>
        </div>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/#cursos" className="hover:text-white">Cursos</Link>
          <a href="https://astrabolivia.org" className="hover:text-white">astrabolivia.org</a>
        </nav>
      </div>
    </footer>
  );
}

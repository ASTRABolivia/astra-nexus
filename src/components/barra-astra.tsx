import Image from "next/image";
import logoAstra from "../../public/logo-astra.png";
import { urlWeb } from "@/lib/sitio";

/** Los mismos enlaces del menú de la web principal (astra-web, src/data/navigation.ts). */
const ENLACES = [
  { label: "Inicio", ruta: "/" },
  { label: "Nosotros", ruta: "/nosotros" },
  { label: "Programas", ruta: "/programas" },
  { label: "Blog", ruta: "/blog" },
  { label: "Contacto", ruta: "/contacto" },
];

/** Franja de ASTRA Bolivia sobre la cabecera de Academy: logo, menú de la web y botón para volver. */
export function BarraAstra() {
  const web = urlWeb();
  return (
    <div className="border-b border-white/10 bg-[#03050d] px-4 sm:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 py-2">
        <a href={`${web}/`} className="flex shrink-0 items-center gap-2" aria-label="ASTRA Bolivia, página principal">
          <Image src={logoAstra} alt="" className="h-7 w-7 rounded-md" />
          <span className="text-sm font-extrabold tracking-tight text-white">
            ASTRA <span className="text-[#22D3EE]">BOLIVIA</span>
          </span>
        </a>
        <nav aria-label="ASTRA Bolivia" className="hidden items-center gap-6 md:flex">
          {ENLACES.map((e) => (
            <a key={e.ruta} href={`${web}${e.ruta}`} className="text-[13px] font-medium text-slate-400 transition hover:text-white">
              {e.label}
            </a>
          ))}
        </nav>
        <a
          href={`${web}/`}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-noche transition hover:bg-[#22D3EE]"
        >
          <svg className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12l7.5-7.5M3 12h18" />
          </svg>
          Volver a ASTRA Bolivia
        </a>
      </div>
    </div>
  );
}

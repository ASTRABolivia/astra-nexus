import Image from "next/image";
import logo from "../../public/logo-astra.png";

/** Logo de ASTRA con la etiqueta "Academy" (como "Gerencia" en el portal). */
export function Marca({ claro = false }: { claro?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Image src={logo} alt="ASTRA Bolivia" priority className="size-11" />
      <div className="leading-none">
        <p className={`titulo-astra text-base ${claro ? "!text-white" : ""}`}>ASTRA Bolivia</p>
        <span
          className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            claro ? "bg-white text-noche" : "bg-noche text-dorado"
          }`}
        >
          Academy
        </span>
      </div>
    </div>
  );
}

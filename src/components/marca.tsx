import Image from "next/image";
import isotipo from "../../public/academy-isotipo.png";
import isotipoClaro from "../../public/academy-isotipo-claro.png";

/** Isotipo de ASTRA Academy con su nombre: "ASTRA Academy · by ASTRA Bolivia". `claro` = sobre fondo oscuro. */
export function Marca({ claro = false }: { claro?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Image src={claro ? isotipoClaro : isotipo} alt="" priority className="h-12 w-auto" />
      <div className="leading-none">
        <p className={`titulo-astra text-[17px] ${claro ? "!text-white" : ""}`}>
          ASTRA <span className={claro ? "text-verde" : "text-verde-oscuro"}>Academy</span>
        </p>
        <p className={`mt-1 text-[11px] font-medium ${claro ? "text-claro" : "text-gris"}`}>by ASTRA Bolivia</p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { FormularioInscripcion } from "@/components/formulario-inscripcion";
import Image from "next/image";
import isotipo from "../../../public/academy-isotipo.png";
import { gruposAbiertos, textoGrupo } from "@/lib/inscripcion";
import { obtenerSesion } from "@/lib/sesion";

export const metadata: Metadata = {
  title: "Inscripciones",
  description: "Inscríbete a las clases presenciales de ASTRA Academy o a los cursos virtuales de ASTRA Academy.",
  alternates: { canonical: "inscripcion" },
};
export const dynamic = "force-dynamic";

export default async function Inscripcion() {
  const [{ user }, grupos] = await Promise.all([obtenerSesion(), gruposAbiertos()]);
  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-b from-cielo to-fondo px-4 pt-12 pb-10 sm:px-8 sm:pt-16">
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 size-[26rem] rounded-full border-[14px] border-verde/15" />
        <div className="relative mx-auto flex max-w-3xl items-center gap-6">
          <div className="min-w-0 flex-1">
            <span className="inline-flex rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-verde-oscuro ring-1 ring-linea">Inscripciones abiertas</span>
            <h1 className="titulo-astra mt-4 text-4xl sm:text-5xl">Inscríbete</h1>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-gris">
              Elige clases presenciales en tu colegio o cursos virtuales a tu ritmo. Te toma menos de tres minutos.
            </p>
          </div>
          <Image src={isotipo} alt="" priority className="hidden h-auto w-32 shrink-0 sm:block" />
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-4 pb-4 sm:px-8">
        <FormularioInscripcion
          grupos={grupos.map((g) => ({ id: g.id, colegio: g.colegio.trim(), nivel: g.nivel, texto: textoGrupo(g) }))}
          conSesion={!!user}
          correoSesion={user?.email ?? ""}
        />
      </div>
    </main>
  );
}

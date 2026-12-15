import type { Metadata } from "next";
import { FormularioInscripcion } from "@/components/formulario-inscripcion";
import Image from "next/image";
import isotipo from "../../../public/academy-isotipo-claro.png";
import { gruposAbiertos } from "@/lib/inscripcion";
import { obtenerSesion } from "@/lib/sesion";

export const metadata: Metadata = {
  title: "Inscripciones",
  description: "Inscríbete a los cursos modulares y talleres presenciales de ASTRA Academy o a sus cursos virtuales.",
  alternates: { canonical: "inscripcion" },
};
export const dynamic = "force-dynamic";

export default async function Inscripcion() {
  const [{ user }, grupos] = await Promise.all([obtenerSesion(), gruposAbiertos()]);
  return (
    <main>
      <section className="relative overflow-hidden bg-[#070b18] px-4 pt-12 pb-12 text-white sm:px-8 sm:pt-16 sm:pb-14">
        <div aria-hidden className="estrellas pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 h-[420px] w-[420px] rounded-full bg-verde/20 blur-[120px]" />
        <div className="relative mx-auto flex max-w-3xl items-center gap-6">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-verde/30 bg-verde/10 px-4 py-1.5 text-xs font-bold tracking-widest text-[#9fe0d1] uppercase">
              <span className="h-2 w-2 rounded-full bg-verde shadow-[0_0_8px_#44ae97]" />
              Inscripciones abiertas
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">Inscríbete</h1>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-300">
              Elige un curso modular o un taller presencial, o cursos virtuales a tu ritmo. Te toma menos de tres minutos.
            </p>
          </div>
          <Image src={isotipo} alt="" priority className="logo-flota hidden h-auto w-32 shrink-0 sm:block" />
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-4 pt-8 pb-4 sm:px-8">
        <FormularioInscripcion
          grupos={grupos}
          conSesion={!!user}
          correoSesion={user?.email ?? ""}
        />
      </div>
    </main>
  );
}

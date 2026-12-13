import type { Metadata } from "next";
import { FormularioInscripcion } from "@/components/formulario-inscripcion";
import { Estrellas } from "@/components/ui";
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
      <section className="relative overflow-hidden bg-noche px-4 py-12 sm:px-8 sm:py-16">
        <Estrellas />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-verde">Inscripciones abiertas</span>
          <h1 className="titulo-astra mt-4 text-4xl !text-white sm:text-5xl">Inscríbete</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-claro">
            Elige clases presenciales en tu colegio o cursos virtuales a tu ritmo. Te toma menos de tres minutos.
          </p>
        </div>
      </section>
      <div className="mx-auto -mt-6 max-w-3xl px-4 sm:px-8">
        <FormularioInscripcion
          grupos={grupos.map((g) => ({ id: g.id, colegio: g.colegio.trim(), nivel: g.nivel, texto: textoGrupo(g) }))}
          conSesion={!!user}
          correoSesion={user?.email ?? ""}
        />
      </div>
    </main>
  );
}

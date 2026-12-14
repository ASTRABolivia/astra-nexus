import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Estrellas, botonDorado, botonSecundario } from "@/components/ui";
import { textoGrupoCompleto } from "@/lib/inscripcion";
import { crearClienteAdmin } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Inscripción recibida", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

/** Confirmación. El enlace lleva el id (imposible de adivinar); solo muestra el nombre y el horario. */
export default async function InscripcionLista({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const admin = crearClienteAdmin();
  const { data } = await admin
    .from("ac_inscripciones")
    .select("modalidad, estado, est_nombres, programa, es_adulto, grupo:ac_grupos!ac_inscripciones_grupo_id_fkey(tipo, cursos, colegio, nivel, nombre, dias, horario, sede, edad_min, edad_max)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const grupo = data.grupo as unknown as Parameters<typeof textoGrupoCompleto>[0] | null;
  const presencial = data.modalidad === "presencial";

  return (
    <main className="relative overflow-hidden bg-noche px-4 py-16 sm:px-8 sm:py-24">
      <Estrellas />
      <div className="relative mx-auto max-w-xl rounded-3xl bg-white p-8 text-center sm:p-10">
        <p aria-hidden="true" className="text-5xl">🚀</p>
        <h1 className="titulo-astra mt-4 text-3xl">¡Inscripción recibida!</h1>
        {presencial ? (
          <>
            <p className="mt-4 text-base leading-relaxed text-gris">
              {data.es_adulto ? "Tu inscripción" : `La inscripción de ${data.est_nombres}`} llegó bien.
            </p>
            <p className="mt-3 rounded-2xl bg-fondo px-4 py-3 text-sm text-noche">
              {grupo ? (
                <>
                  Grupo, por confirmar: <strong>{textoGrupoCompleto(grupo)}</strong>
                </>
              ) : (
                "Por ahora no hay un grupo disponible para su edad u horario: te escribiremos cuando se abra uno."
              )}
            </p>
            <p className="mt-4 text-sm text-gris">El equipo de ASTRA Academy te escribirá por WhatsApp para confirmar.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/inscripcion" className={botonSecundario}>Inscribir a otra persona</Link>
              <Link href="/" className={botonDorado}>Ver los cursos en línea</Link>
            </div>
          </>
        ) : (
          <>
            <p className="mt-4 text-base leading-relaxed text-gris">Tu cuenta de ASTRA Academy está lista. Ya puedes elegir tu primer curso en línea.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/" className={botonDorado}>Elegir un curso</Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Boton, Formulario } from "@/components/formulario";
import { Tarjeta, Titulo, campo, etiqueta } from "@/components/ui";
import { guardarDatos } from "@/lib/acciones/cuenta";
import { exigirSesion } from "@/lib/sesion";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

export default async function Cuenta() {
  const { user, estudiante, nombre } = await exigirSesion("/cuenta");
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
      <Titulo subtitulo={user.email}>Mi cuenta</Titulo>
      <Tarjeta>
        <Formulario accion={guardarDatos} className="flex flex-col gap-4">
          <label className={etiqueta}>
            Nombre y apellido <span className="font-normal text-gris">(así saldrá en tus certificados)</span>
            <input name="nombre" defaultValue={estudiante?.nombre || nombre} required maxLength={120} className={campo} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={etiqueta}>
              Ciudad
              <input name="ciudad" defaultValue={estudiante?.ciudad ?? ""} maxLength={80} className={campo} />
            </label>
            <label className={etiqueta}>
              Colegio, universidad o trabajo
              <input name="institucion" defaultValue={estudiante?.institucion ?? ""} maxLength={120} className={campo} />
            </label>
          </div>
          <label className="flex items-start gap-2.5 text-sm text-noche">
            <input type="checkbox" name="novedades" defaultChecked={estudiante?.acepta_novedades ?? false} className="mt-0.5 size-4 accent-noche" />
            Quiero recibir por correo los cursos nuevos de ASTRA
          </label>
          <Boton className="self-start">Guardar</Boton>
        </Formulario>
      </Tarjeta>
      <p className="mt-6 text-sm">
        <Link href="/cuenta/contrasena" className="font-semibold text-rojo hover:underline">Cambiar mi contraseña</Link>
      </p>
    </main>
  );
}

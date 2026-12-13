import type { Metadata } from "next";
import Link from "next/link";
import { Boton, Formulario } from "@/components/formulario";
import { Tarjeta, Titulo, campo, etiqueta } from "@/components/ui";
import { cambiarClave } from "@/lib/acciones/cuenta";
import { exigirSesion } from "@/lib/sesion";

export const metadata: Metadata = { title: "Cambiar contraseña", robots: { index: false } };

export default async function CambiarContrasena() {
  await exigirSesion("/cuenta/contrasena");
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
      <Titulo subtitulo="Usa al menos 8 caracteres">Nueva contraseña</Titulo>
      <Tarjeta>
        <Formulario accion={cambiarClave} className="flex flex-col gap-4">
          <label className={etiqueta}>
            Contraseña nueva
            <input name="clave" type="password" autoComplete="new-password" minLength={8} required className={campo} />
          </label>
          <label className={etiqueta}>
            Repítela
            <input name="repetir" type="password" autoComplete="new-password" minLength={8} required className={campo} />
          </label>
          <Boton className="self-start">Guardar contraseña</Boton>
        </Formulario>
      </Tarjeta>
      <p className="mt-6 text-sm">
        <Link href="/mi-aprendizaje" className="font-semibold text-rojo hover:underline">Ir a mis cursos →</Link>
      </p>
    </main>
  );
}

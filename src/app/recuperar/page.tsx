import type { Metadata } from "next";
import Link from "next/link";
import { Boton, Formulario } from "@/components/formulario";
import { PantallaCuenta } from "@/components/pantalla-cuenta";
import { campo, etiqueta } from "@/components/ui";
import { recuperarClave } from "@/lib/acciones/cuenta";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false } };

export default function Recuperar() {
  return (
    <PantallaCuenta
      titulo="¿Olvidaste tu contraseña?"
      subtitulo="Te enviamos un enlace para crear una nueva"
      pie={<Link href="/entrar" className="font-semibold text-dorado hover:underline">Volver a entrar</Link>}
    >
      <Formulario accion={recuperarClave} className="flex flex-col gap-4">
        <label className={etiqueta}>
          Correo
          <input name="email" type="email" autoComplete="email" required className={campo} />
        </label>
        <Boton className="mt-2 w-full" pendiente="Enviando…">Enviar enlace</Boton>
      </Formulario>
    </PantallaCuenta>
  );
}

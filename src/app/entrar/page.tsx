import type { Metadata } from "next";
import Link from "next/link";
import { Boton, Formulario } from "@/components/formulario";
import { PantallaCuenta } from "@/components/pantalla-cuenta";
import { campo, etiqueta } from "@/components/ui";
import { entrar } from "@/lib/acciones/cuenta";
import { rutaSegura } from "@/lib/sesion";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ volver?: string; enlace?: string }> }) {
  const { volver, enlace } = await searchParams;
  const destino = rutaSegura(volver, "/mi-aprendizaje");
  return (
    <PantallaCuenta
      titulo="Entrar"
      subtitulo="Sigue aprendiendo donde lo dejaste"
      pie={<>¿Primera vez? <Link href={`/registro?volver=${encodeURIComponent(destino)}`} className="font-semibold text-dorado hover:underline">Crea tu cuenta gratis</Link></>}
    >
      {enlace === "vencido" && (
        <p role="alert" className="mb-5 rounded-xl bg-[#f7e3e1] px-3.5 py-2.5 text-sm text-[#8a2a24]">
          Ese enlace ya no sirve (vence o se usa una sola vez, y hay que abrirlo en el mismo navegador). Entra con tu contraseña o pide uno nuevo.
        </p>
      )}
      <Formulario accion={entrar} className="flex flex-col gap-4">
        <input type="hidden" name="volver" value={destino} />
        <label className={etiqueta}>
          Correo
          <input name="email" type="email" autoComplete="email" required className={campo} />
        </label>
        <label className={etiqueta}>
          Contraseña
          <input name="password" type="password" autoComplete="current-password" required className={campo} />
        </label>
        <Boton className="mt-2 w-full" pendiente="Entrando…">Entrar</Boton>
        <Link href="/recuperar" className="text-center text-sm font-medium text-rojo hover:underline">Olvidé mi contraseña</Link>
      </Formulario>
    </PantallaCuenta>
  );
}

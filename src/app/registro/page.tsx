import type { Metadata } from "next";
import Link from "next/link";
import { Boton, Formulario } from "@/components/formulario";
import { PantallaCuenta } from "@/components/pantalla-cuenta";
import { campo, etiqueta } from "@/components/ui";
import { registrarse } from "@/lib/acciones/cuenta";
import { rutaSegura } from "@/lib/sesion";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function Registro({ searchParams }: { searchParams: Promise<{ volver?: string }> }) {
  const destino = rutaSegura((await searchParams).volver, "/mi-aprendizaje");
  return (
    <PantallaCuenta
      titulo="Crea tu cuenta"
      subtitulo="Gratis, para guardar tu avance en los cursos"
      pie={<>¿Ya tienes cuenta? <Link href={`/entrar?volver=${encodeURIComponent(destino)}`} className="font-semibold text-dorado hover:underline">Entra aquí</Link></>}
    >
      <Formulario accion={registrarse} className="flex flex-col gap-4">
        <input type="hidden" name="volver" value={destino} />
        <label className={etiqueta}>
          Nombre y apellido
          <input name="nombre" autoComplete="name" required className={campo} />
        </label>
        <label className={etiqueta}>
          Correo
          <input name="email" type="email" autoComplete="email" required className={campo} />
        </label>
        <label className={etiqueta}>
          Contraseña <span className="font-normal text-gris">(mínimo 8 caracteres)</span>
          <input name="password" type="password" autoComplete="new-password" minLength={8} required className={campo} />
        </label>
        <label className={etiqueta}>
          Ciudad <span className="font-normal text-gris">(opcional)</span>
          <input name="ciudad" autoComplete="address-level2" maxLength={80} className={campo} />
        </label>
        <label className="flex items-start gap-2.5 text-sm text-noche">
          <input type="checkbox" name="acepto" required className="mt-0.5 size-4 accent-noche" />
          <span>Acepto que ASTRA guarde mis datos y mi avance para darme los cursos. Si soy menor de edad, tengo permiso de mi madre, padre o tutor.</span>
        </label>
        <label className="flex items-start gap-2.5 text-sm text-noche">
          <input type="checkbox" name="novedades" className="mt-0.5 size-4 accent-noche" />
          <span>Quiero recibir por correo los cursos nuevos (opcional)</span>
        </label>
        <Boton className="mt-2 w-full" variante="rojo" pendiente="Creando tu cuenta…">Crear cuenta</Boton>
      </Formulario>
    </PantallaCuenta>
  );
}

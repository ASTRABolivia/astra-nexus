import type { ReactNode } from "react";
import { Estrellas } from "./ui";

/** Marco de las pantallas de entrar, registrarse y recuperar contraseña. */
export function PantallaCuenta({ titulo, subtitulo, children, pie }: { titulo: string; subtitulo: string; children: ReactNode; pie?: ReactNode }) {
  return (
    <main className="relative overflow-hidden bg-noche px-4 py-14 sm:py-20">
      <Estrellas />
      <div className="relative mx-auto max-w-md">
        <div className="rounded-3xl bg-white p-7 shadow-xl sm:p-9">
          <h1 className="titulo-astra text-3xl">{titulo}</h1>
          <p className="mt-2 text-base font-medium text-rojo">{subtitulo}</p>
          <div className="mt-7">{children}</div>
        </div>
        {pie && <div className="mt-6 text-center text-sm text-claro">{pie}</div>}
      </div>
    </main>
  );
}

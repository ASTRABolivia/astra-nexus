"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { Estado } from "@/lib/tipos";

type Accion = (prev: Estado, fd: FormData) => Promise<Estado>;

export function Formulario({ accion, children, className }: { accion: Accion; children: ReactNode; className?: string }) {
  const [estado, despachar] = useActionState(accion, {});
  return (
    <form action={despachar} className={className}>
      {children}
      <Mensaje estado={estado} />
    </form>
  );
}

export function Mensaje({ estado }: { estado: Estado }) {
  if (estado.error) {
    return (
      <p role="alert" className="mt-3 rounded-xl bg-[#f7e3e1] px-3.5 py-2.5 text-sm text-[#8a2a24]">
        {estado.error}
      </p>
    );
  }
  if (estado.ok) {
    return (
      <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
        {estado.ok}
      </p>
    );
  }
  return null;
}

const ESTILOS = {
  primario: "bg-noche text-white hover:bg-noche-suave",
  dorado: "bg-dorado text-noche hover:bg-[#f2c26a]",
  rojo: "bg-rojo text-white hover:bg-[#9a352f]",
  secundario: "bg-white text-noche ring-1 ring-linea hover:bg-fondo",
  peligro: "bg-white text-rojo ring-1 ring-[#ecc7c3] hover:bg-[#f7e3e1]",
};
type Variante = keyof typeof ESTILOS;

export function Boton({
  children,
  variante = "primario",
  className = "",
  pendiente = "Guardando…",
}: {
  children: ReactNode;
  variante?: Variante;
  className?: string;
  pendiente?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${ESTILOS[variante]} ${className}`}
    >
      {pending ? pendiente : children}
    </button>
  );
}

/** Botón que pide confirmación y luego ejecuta una acción del servidor. */
export function BotonConfirmar({
  accion,
  pregunta,
  children,
  variante = "peligro",
  className = "",
}: {
  accion: () => Promise<Estado>;
  pregunta: string;
  children: ReactNode;
  variante?: Variante;
  className?: string;
}) {
  const [estado, despachar] = useActionState(async () => accion(), {} as Estado);
  return (
    <form
      action={despachar}
      className={className}
      onSubmit={(e) => {
        if (!window.confirm(pregunta)) e.preventDefault();
      }}
    >
      <Boton variante={variante} pendiente="…">
        {children}
      </Boton>
      <Mensaje estado={estado} />
    </form>
  );
}

/** Botón de un clic que ejecuta una acción del servidor. */
export function BotonAccion({
  accion,
  children,
  variante = "primario",
  className = "",
  pendiente = "…",
  etiqueta,
}: {
  accion: () => Promise<Estado>;
  children: ReactNode;
  variante?: Variante;
  className?: string;
  pendiente?: string;
  etiqueta?: string;
}) {
  const [estado, despachar] = useActionState(async () => accion(), {} as Estado);
  return (
    <form action={despachar} className={className} aria-label={etiqueta}>
      <Boton variante={variante} pendiente={pendiente}>
        {children}
      </Boton>
      <Mensaje estado={estado} />
    </form>
  );
}

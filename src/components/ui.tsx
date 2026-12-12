import type { ReactNode } from "react";

export const campo =
  "mt-1.5 block w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm text-tinta ring-1 ring-linea placeholder:text-slate-400 focus:ring-2 focus:ring-noche focus:outline-none";
export const etiqueta = "block text-sm font-medium text-noche";

/** Clases de botón para enlaces que se ven como botón. */
export const botonPrincipal =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-noche px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-noche-suave";
export const botonDorado =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-dorado px-5 py-2.5 text-sm font-bold text-noche transition hover:bg-white";
export const botonRojo =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-rojo px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#9a352f]";
export const botonSecundario =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-noche ring-1 ring-linea transition hover:bg-fondo";

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white p-6 ring-1 ring-linea ${className}`}>{children}</div>;
}

export function Pastilla({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex rounded-full bg-noche px-3.5 py-1 text-xs font-medium text-dorado ${className}`}>
      {children}
    </span>
  );
}

/** Título de página al estilo del brochure, con subtítulo rojo opcional. */
export function Titulo({ children, subtitulo, accion }: { children: ReactNode; subtitulo?: ReactNode; accion?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="titulo-astra text-3xl sm:text-4xl">{children}</h1>
        {subtitulo && <p className="mt-2 text-base font-medium text-rojo">{subtitulo}</p>}
      </div>
      {accion}
    </div>
  );
}

export function Seccion({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`titulo-astra text-sm tracking-wide ${className}`}>{children}</h2>;
}

/** Barra de avance en %. */
export function Barra({ valor, oscuro = false }: { valor: number; oscuro?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={`h-2 w-full overflow-hidden rounded-full ${oscuro ? "bg-white/15" : "bg-[#eceef4]"}`}>
        <div className={`h-full rounded-full ${oscuro ? "bg-dorado" : "bg-noche"}`} style={{ width: `${Math.min(100, valor)}%` }} />
      </div>
      <span className={`w-10 text-right text-xs font-semibold tabular-nums ${oscuro ? "text-white" : "text-noche"}`}>{valor}%</span>
    </div>
  );
}

/** Cielo con estrellas para fondos azul noche (decorativo). */
export function Estrellas({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <g fill="#ffffff">
        {[[80, 60, 1.5], [220, 140, 1], [410, 40, 1.2], [560, 210, 1], [690, 90, 1.6], [820, 30, 1], [960, 170, 1.3], [1100, 60, 1], [1250, 130, 1.6], [1380, 40, 1.1], [140, 300, 1.1], [350, 330, 1.4], [1330, 290, 1.2], [40, 200, 1], [630, 330, 0.9], [1040, 280, 1]].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g fill="#f6d18b">
        <path d="M300 90 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
        <path d="M1180 240 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" />
      </g>
    </svg>
  );
}

/** Silueta de los Andes nevados, como en el logo (decorativa). */
export function Andes() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 170" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full sm:h-36">
      <path d="M0 170 L0 105 L90 70 L150 90 L240 30 L300 60 L380 10 L450 50 L520 22 L610 80 L700 40 L770 65 L860 0 L930 45 L1010 20 L1090 70 L1170 15 L1250 55 L1340 30 L1440 75 L1440 170 Z" fill="#141a45" />
      <path d="M240 30 L265 42 L280 36 L300 60 M380 10 L405 26 L420 20 L450 50 M860 0 L885 20 L900 13 L930 45 M1170 15 L1195 30 L1210 23 L1250 55" fill="none" stroke="#dfe6ff" strokeWidth="2" />
    </svg>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-gris">{children}</p>;
}

import { Fragment } from "react";

/**
 * Muestra el texto de una lección tal como lo escribe el docente:
 * párrafos separados por una línea en blanco, y listas con líneas que empiezan con "- ".
 * No interpreta HTML (así nadie puede meter código en la página).
 */
export function Contenido({ texto }: { texto: string }) {
  const bloques = texto.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  if (!bloques.length) return null;
  return (
    <div className="flex max-w-3xl flex-col gap-4 text-base leading-relaxed text-[#2a2f4f]">
      {bloques.map((b, i) => {
        const lineas = b.split("\n");
        if (lineas.every((l) => /^\s*[-•]\s+/.test(l))) {
          return (
            <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5">
              {lineas.map((l, j) => (
                <li key={j}>{l.replace(/^\s*[-•]\s+/, "")}</li>
              ))}
            </ul>
          );
        }
        if (lineas.length === 1 && /^#\s+/.test(b)) {
          return (
            <h3 key={i} className="pt-2 text-lg font-bold text-noche">
              {b.replace(/^#\s+/, "")}
            </h3>
          );
        }
        return (
          <p key={i}>
            {lineas.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {l}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

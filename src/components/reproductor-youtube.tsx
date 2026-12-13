"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Jugador = { destroy: () => void };
type YT = { Player: new (el: HTMLElement, o: Record<string, unknown>) => Jugador; PlayerState: { ENDED: number } };
declare global {
  interface Window {
    YT?: YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** Carga una sola vez la API del reproductor de YouTube. */
function cargarApi(): Promise<YT> {
  return new Promise((resolver) => {
    if (window.YT?.Player) return resolver(window.YT);
    const anterior = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      anterior?.();
      resolver(window.YT!);
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
  });
}

/**
 * Video de la lección dentro de ASTRA Academy (YouTube "No listado", sin videos sugeridos de otros canales).
 * Al terminar el video, si el estudiante está inscrito, la lección se marca sola como completada.
 * Etapa 2: este componente se cambia por el reproductor de Bunny, sin tocar lo demás.
 */
export function ReproductorYoutube({ id, titulo, alTerminar }: { id: string; titulo: string; alTerminar?: () => Promise<unknown> }) {
  const caja = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const avisado = useRef(false);
  // En una ref: si la página se refresca (p. ej. al marcar la lección), el video no se vuelve a cargar.
  const terminar = useRef(alTerminar);
  terminar.current = alTerminar;
  const refrescar = useRef(router.refresh);
  refrescar.current = router.refresh;

  useEffect(() => {
    let jugador: Jugador | null = null;
    let vivo = true;
    cargarApi().then((YT) => {
      if (!vivo || !caja.current) return;
      const el = document.createElement("div");
      caja.current.replaceChildren(el);
      jugador = new YT.Player(el, {
        videoId: id,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onStateChange: async (e: { data: number }) => {
            if (e.data === YT.PlayerState.ENDED && terminar.current && !avisado.current) {
              avisado.current = true;
              await terminar.current();
              refrescar.current();
            }
          },
        },
      });
      const iframe = caja.current.querySelector("iframe");
      if (iframe) iframe.title = `Video: ${titulo}`;
    });
    return () => {
      vivo = false;
      jugador?.destroy();
    };
  }, [id, titulo]);

  return (
    <div className="aspect-video overflow-hidden rounded-2xl bg-noche [&_iframe]:h-full [&_iframe]:w-full">
      <div ref={caja} className="grid h-full place-items-center text-sm text-claro">
        Cargando el video…
      </div>
    </div>
  );
}

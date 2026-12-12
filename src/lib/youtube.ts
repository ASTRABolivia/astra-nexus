/**
 * Saca el id de un video de YouTube de cualquier enlace habitual:
 * youtu.be/ID, youtube.com/watch?v=ID, /embed/ID, /shorts/ID, /live/ID.
 */
export function idYoutube(enlace: string | null | undefined): string | null {
  if (!enlace) return null;
  let u: URL;
  try {
    u = new URL(enlace.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v");
    else {
      const [, tipo, valor] = u.pathname.split("/");
      if (["embed", "shorts", "live", "v"].includes(tipo)) id = valor;
    }
  }
  return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
}

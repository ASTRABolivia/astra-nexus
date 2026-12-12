import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { crearCliente } from "@/lib/supabase/server";
import { rutaSegura } from "@/lib/sesion";
import { urlSitio } from "@/lib/sitio";

/** Enlace del correo "crea tu contraseña nueva": inicia sesión con el código de un solo uso y lleva a cambiarla. */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const siguiente = rutaSegura(p.get("siguiente"), "/mi-aprendizaje");
  const tokenHash = p.get("token_hash");
  const tipo = p.get("type") as EmailOtpType | null;
  let ok = false;
  if (tokenHash && tipo === "recovery") {
    const supabase = await crearCliente();
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo })).error;
  }
  // Se usa la dirección pública: detrás del rewrite de astrabolivia.org, request.url es la de Vercel.
  return NextResponse.redirect(`${urlSitio()}${ok ? siguiente : "/entrar?enlace=vencido"}`);
}

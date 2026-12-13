import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Cliente con la sesión de quien visita: respeta todos los permisos (RLS). */
export async function crearCliente() {
  const cookieStore = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(lista) {
        try {
          lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Desde un Server Component no se pueden escribir cookies; el middleware las renueva.
        }
      },
    },
  });
}

/**
 * Cliente con la clave secreta (service role). Ignora los permisos.
 * Solo para crear cuentas de estudiante y enlaces de recuperación: nunca para leer datos de otras personas.
 */
export function crearClienteAdmin() {
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!clave) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY en las variables de entorno.");
  // Una clave con caracteres raros (p. ej. se copió el valor oculto "••••") hace fallar cada consulta,
  // y la librería reintenta varias veces antes de rendirse: la página tarda ~8 s y no trae datos.
  if (/[^\x21-\x7e]/.test(clave)) {
    console.error(`[supabase] SUPABASE_SERVICE_ROLE_KEY tiene caracteres inválidos (largo ${clave.length}). Vuelve a copiarla desde Supabase → Project Settings → API Keys.`);
  }
  return createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
}

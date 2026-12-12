"use server";

import { redirect } from "next/navigation";
import { enviarCorreo } from "../correo";
import { obtenerSesion, rutaSegura } from "../sesion";
import { urlSitio } from "../sitio";
import { crearCliente, crearClienteAdmin } from "../supabase/server";
import type { Estado } from "../tipos";

const correoValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;
const texto = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function entrar(_: Estado, fd: FormData): Promise<Estado> {
  const email = texto(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const volver = rutaSegura(texto(fd, "volver", 300), "/mi-aprendizaje");
  if (!email || !password) return { error: "Escribe tu correo y tu contraseña." };
  const supabase = await crearCliente();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Correo o contraseña incorrectos." };
  redirect(volver);
}

/**
 * Registro de estudiantes. La cuenta la crea el servidor (no el navegador): así en Supabase puede seguir
 * desactivado "Allow new users to sign up" y nadie crea cuentas del equipo por su cuenta.
 * Sin "portal: gerencia" en los datos, la base crea la ficha de estudiante (aca_estudiantes) y no un perfil del equipo.
 */
export async function registrarse(_: Estado, fd: FormData): Promise<Estado> {
  const nombre = texto(fd, "nombre", 120);
  const email = texto(fd, "email").toLowerCase();
  const ciudad = texto(fd, "ciudad", 80);
  const password = String(fd.get("password") ?? "");
  const volver = rutaSegura(texto(fd, "volver", 300), "/mi-aprendizaje");
  if (nombre.length < 2) return { error: "Escribe tu nombre." };
  if (!correoValido(email)) return { error: "Revisa tu correo: no parece válido." };
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (password.length > 72) return { error: "La contraseña es demasiado larga (máximo 72 caracteres)." };
  if (fd.get("acepto") !== "on") return { error: "Para crear tu cuenta, acepta el uso de tus datos." };

  const admin = crearClienteAdmin();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { nombre } });
  if (error || !data.user) {
    if (error?.code === "email_exists" || error?.status === 422) return { error: "Ya hay una cuenta con ese correo. Entra con tu contraseña (si eres del equipo de ASTRA, usa la misma del portal)." };
    if (error?.code === "weak_password") return { error: "Esa contraseña es muy fácil de adivinar. Prueba otra." };
    return { error: "No se pudo crear la cuenta. Intenta de nuevo en unos minutos." };
  }
  if (ciudad || fd.get("novedades") === "on") {
    await admin.from("aca_estudiantes").update({ ciudad: ciudad || null, acepta_novedades: fd.get("novedades") === "on" }).eq("id", data.user.id);
  }

  const supabase = await crearCliente();
  const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
  if (e2) redirect(`/entrar?volver=${encodeURIComponent(volver)}`);
  redirect(volver);
}

/** Envía por Gmail un enlace de un solo uso para crear una contraseña nueva. */
export async function recuperarClave(_: Estado, fd: FormData): Promise<Estado> {
  const email = texto(fd, "email").toLowerCase();
  if (!correoValido(email)) return { error: "Escribe el correo con el que te registraste." };
  const mensaje = { ok: "Si ese correo tiene una cuenta, te llegará en unos minutos un enlace para crear una contraseña nueva (revisa también Spam)." };
  const admin = crearClienteAdmin();
  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email });
  // Mismo mensaje exista o no la cuenta (así nadie averigua quién está registrado).
  if (error || !data.properties?.hashed_token) return mensaje;
  const enlace = `${urlSitio()}/auth/confirmar?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=recovery&siguiente=${encodeURIComponent("/cuenta/contrasena")}`;
  const enviado = await enviarCorreo({
    para: email,
    asunto: "Crea tu nueva contraseña de ASTRA Academy",
    nombre: (data.user?.user_metadata?.nombre as string | undefined) ?? "",
    parrafos: ["Pediste crear una contraseña nueva para tu cuenta de ASTRA Academy.", "Pulsa el botón y escribe la contraseña que quieras usar."],
    boton: { texto: "Crear mi contraseña nueva", url: enlace },
    nota: "El enlace sirve una sola vez y vence en una hora. Si no lo pediste, ignora este correo: tu contraseña sigue igual.",
  });
  if (!enviado) return { error: "Ahora no pudimos enviar el correo. Intenta más tarde o escríbenos a ASTRA Bolivia." };
  return mensaje;
}

export async function cambiarClave(_: Estado, fd: FormData): Promise<Estado> {
  const clave = String(fd.get("clave") ?? "");
  const repetir = String(fd.get("repetir") ?? "");
  if (clave.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (clave !== repetir) return { error: "Las contraseñas no coinciden." };
  const supabase = await crearCliente();
  const { error } = await supabase.auth.updateUser({ password: clave });
  if (error) {
    if (error.code === "same_password") return { error: "La nueva contraseña debe ser distinta de la actual." };
    return { error: "No se pudo cambiar la contraseña. Vuelve a pedir el enlace e intenta de nuevo." };
  }
  return { ok: "Tu contraseña se cambió." };
}

/** Datos de la ficha de estudiante (si es alguien del equipo sin ficha, se le crea). */
export async function guardarDatos(_: Estado, fd: FormData): Promise<Estado> {
  const { supabase, user } = await obtenerSesion();
  if (!user) return { error: "Tu sesión se cerró. Vuelve a entrar." };
  const nombre = texto(fd, "nombre", 120);
  if (nombre.length < 2) return { error: "Escribe tu nombre." };
  const fila = {
    id: user.id,
    email: user.email ?? "",
    nombre,
    ciudad: texto(fd, "ciudad", 80) || null,
    institucion: texto(fd, "institucion", 120) || null,
    acepta_novedades: fd.get("novedades") === "on",
  };
  const { error } = await supabase.from("aca_estudiantes").upsert(fila, { onConflict: "id" });
  if (error) return { error: "No se pudo guardar." };
  return { ok: "Guardado. Así aparecerá tu nombre en tus certificados." };
}

import "server-only";
import nodemailer from "nodemailer";
import { urlSitio } from "./sitio";

/*
 * Correos de ASTRA Academy, enviados desde el mismo Gmail de ASTRA que usa el Portal de Gerencia.
 * Variables en Vercel: GMAIL_USUARIO (Config) y GMAIL_CLAVE_APP (Secret, "contraseña de aplicación" de Google).
 * Si faltan, no se envía nada y se avisa con `false`.
 */

const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function enviarCorreo(c: { para: string; asunto: string; nombre: string; parrafos: string[]; boton?: { texto: string; url: string }; nota?: string }): Promise<boolean> {
  const usuario = process.env.GMAIL_USUARIO;
  const clave = process.env.GMAIL_CLAVE_APP?.replace(/\s/g, "");
  if (!usuario || !clave) {
    console.warn("[correo] Faltan GMAIL_USUARIO o GMAIL_CLAVE_APP: no se envió el correo.");
    return false;
  }
  const primerNombre = c.nombre.split(/\s+/)[0] || "";
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f6f7fb;font-family:Helvetica,Arial,sans-serif;color:#000422">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7fb;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
  <tr><td style="background:#000422;padding:24px 28px">
    <span style="color:#ffffff;font-size:18px;font-weight:800;letter-spacing:.5px">ASTRA ACADEMY</span>
    <div style="color:#f6d18b;font-size:13px;margin-top:6px">Cursos de ciencia del espacio</div>
  </td></tr>
  <tr><td style="padding:28px">
    <p style="margin:0 0 14px;font-size:15px">Hola${primerNombre ? `, ${escapar(primerNombre)}` : ""}:</p>
    ${c.parrafos.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.5">${escapar(p)}</p>`).join("")}
    ${c.boton ? `<p style="margin:24px 0"><a href="${escapar(c.boton.url)}" style="display:inline-block;background:#b5403a;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px;font-size:15px">${escapar(c.boton.texto)}</a></p>` : ""}
    ${c.nota ? `<p style="margin:0;font-size:13px;color:#5d6178;line-height:1.5">${escapar(c.nota)}</p>` : ""}
  </td></tr>
  <tr><td style="padding:16px 28px;background:#f6f7fb;font-size:12px;color:#5d6178">ASTRA Bolivia · <a href="${urlSitio()}" style="color:#5d6178">astrabolivia.org/academy</a></td></tr>
</table></td></tr></table></body></html>`;
  try {
    const transporte = nodemailer.createTransport({ service: "gmail", auth: { user: usuario, pass: clave } });
    await transporte.sendMail({
      from: `"ASTRA Academy" <${usuario}>`,
      to: c.para,
      subject: c.asunto,
      html,
      text: [`Hola${primerNombre ? `, ${primerNombre}` : ""}:`, ...c.parrafos, c.boton ? `${c.boton.texto}: ${c.boton.url}` : "", c.nota ?? ""].filter(Boolean).join("\n\n"),
    });
    return true;
  } catch (e) {
    console.error("[correo] No se pudo enviar:", e);
    return false;
  }
}

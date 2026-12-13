"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { enviarCorreo } from "../correo";
import { obtenerSesion } from "../sesion";
import { urlGerencia, urlSitio } from "../sitio";
import { crearCliente, crearClienteAdmin } from "../supabase/server";
import { textoGrupo } from "../inscripcion";

export type EstadoInscripcion = { error?: string };

const correoValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;
const texto = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
const PARENTESCOS = ["Mamá", "Papá", "Tutor(a)", "Abuelo(a)", "Tío(a)", "Hermano(a)", "Otro"];

/**
 * Formulario de inscripción de Nexus (presencial o virtual). Lo guarda el servidor con la service role:
 * la tabla ac_inscripciones no acepta inserciones desde el navegador.
 * · Presencial → llega a la bandeja de Academy (portal interno) y la base lo ubica sola en un grupo.
 * · Virtual → además se crea (o se usa) su cuenta de Nexus para los cursos en línea.
 */
export async function inscribir(_: EstadoInscripcion, fd: FormData): Promise<EstadoInscripcion> {
  // Trampa para robots: un campo oculto que las personas no llenan.
  if (texto(fd, "sitio_web")) return { error: "No se pudo enviar. Intenta de nuevo." };

  const modalidad = texto(fd, "modalidad") === "virtual" ? "virtual" : texto(fd, "modalidad") === "presencial" ? "presencial" : "";
  if (!modalidad) return { error: "Elige si quieres clases presenciales o cursos virtuales." };
  const esAdulto = texto(fd, "quien") === "yo";

  const f = {
    est_nombres: texto(fd, "est_nombres", 80),
    est_apellidos: texto(fd, "est_apellidos", 80),
    est_fecha_nacimiento: texto(fd, "est_fecha_nacimiento", 10),
    est_colegio: texto(fd, "est_colegio", 120),
    est_curso: texto(fd, "est_curso", 60),
    est_ciudad: texto(fd, "est_ciudad", 80),
    tut_nombre: esAdulto ? "" : texto(fd, "tut_nombre", 120),
    tut_parentesco: esAdulto ? "" : texto(fd, "tut_parentesco", 30),
    tut_celular: texto(fd, "tut_celular", 30),
    tut_correo: texto(fd, "tut_correo").toLowerCase(),
    como_nos_conocio: texto(fd, "como_nos_conocio", 80),
  };
  if (!f.est_nombres || !f.est_apellidos) return { error: "Escribe los nombres y apellidos del estudiante." };
  if (f.est_fecha_nacimiento && !/^\d{4}-\d{2}-\d{2}$/.test(f.est_fecha_nacimiento)) return { error: "Revisa la fecha de nacimiento." };
  if (f.est_fecha_nacimiento) {
    const nacio = new Date(f.est_fecha_nacimiento);
    const anios = (Date.now() - nacio.getTime()) / (365.25 * 864e5);
    if (isNaN(anios) || anios < 3 || anios > 100) return { error: "Revisa la fecha de nacimiento." };
    if (esAdulto && anios < 18) return { error: "Si eres menor de 18 años, pide a tu mamá, papá o tutor que te inscriba." };
  }
  if (!esAdulto && f.tut_nombre.length < 2) return { error: "Escribe el nombre de la mamá, papá o tutor." };
  if (!esAdulto && f.tut_parentesco && !PARENTESCOS.includes(f.tut_parentesco)) return { error: "Elige el parentesco." };
  const digitos = f.tut_celular.replace(/\D/g, "");
  if (digitos.length < 7 || digitos.length > 15) return { error: "Escribe un número de celular (WhatsApp) válido." };
  if (f.tut_correo && !correoValido(f.tut_correo)) return { error: "Revisa el correo: no parece válido." };
  if (fd.get("acepto") !== "on") return { error: "Para inscribirte, acepta el uso de los datos." };

  const admin = crearClienteAdmin();
  let programa = "";
  let grupoPreferido: string | null = null;
  let nxEstudiante: string | null = null;
  let cuentaNueva: { email: string; password: string } | null = null;

  if (modalidad === "presencial") {
    if (!f.est_fecha_nacimiento) return { error: "Para armar los grupos por edad, escribe la fecha de nacimiento." };
    grupoPreferido = texto(fd, "grupo_preferido_id", 40) || null;
    programa = texto(fd, "programa", 120);
    if (grupoPreferido) {
      const { data: g } = await admin.from("ac_grupos").select("id, programa").eq("id", grupoPreferido).eq("abierto", true).maybeSingle();
      if (!g) return { error: "Ese horario ya no está disponible. Elige otro." };
      programa = g.programa as string;
    }
    if (!programa) return { error: "Elige el programa que te interesa." };
  } else {
    programa = "Nexus · cursos en línea";
    const { user } = await obtenerSesion();
    if (user) {
      nxEstudiante = user.id;
      // Alguien del equipo con sesión: se crea su ficha de estudiante si no la tenía.
      await admin.from("nx_estudiantes").upsert({ id: user.id, email: user.email ?? "", nombre: `${f.est_nombres} ${f.est_apellidos}` }, { onConflict: "id", ignoreDuplicates: true });
    } else {
      const email = texto(fd, "cuenta_email").toLowerCase();
      const password = String(fd.get("cuenta_password") ?? "");
      if (!correoValido(email)) return { error: "Escribe el correo con el que el estudiante entrará a Nexus." };
      if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
      if (password.length > 72) return { error: "La contraseña es demasiado larga (máximo 72 caracteres)." };
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { nombre: `${f.est_nombres} ${f.est_apellidos}` },
      });
      if (error || !data.user) {
        if (error?.code === "email_exists" || error?.status === 422) return { error: "Ya hay una cuenta de Nexus con ese correo. Entra con tu contraseña y vuelve a este formulario." };
        if (error?.code === "weak_password") return { error: "Esa contraseña es muy fácil de adivinar. Prueba otra." };
        return { error: "No se pudo crear la cuenta. Intenta de nuevo en unos minutos." };
      }
      nxEstudiante = data.user.id;
      cuentaNueva = { email, password };
      if (f.est_ciudad) await admin.from("nx_estudiantes").update({ ciudad: f.est_ciudad }).eq("id", data.user.id);
    }
  }

  // Doble clic o reenvío: si ya llegó la misma inscripción hace poco, no se duplica.
  const hace10min = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { data: repetida } = await admin
    .from("ac_inscripciones")
    .select("id")
    .eq("modalidad", modalidad)
    .ilike("est_nombres", f.est_nombres)
    .ilike("est_apellidos", f.est_apellidos)
    .eq("tut_celular", f.tut_celular)
    .gte("creado_en", hace10min)
    .maybeSingle();

  let id = repetida?.id as string | undefined;
  if (!id) {
    const { data, error } = await admin
      .from("ac_inscripciones")
      .insert({
        ...f,
        est_fecha_nacimiento: f.est_fecha_nacimiento || null,
        est_correo: cuentaNueva?.email ?? "",
        es_adulto: esAdulto,
        modalidad,
        programa,
        grupo_preferido_id: grupoPreferido,
        salud: modalidad === "presencial" ? texto(fd, "salud", 500) : "",
        autoriza_fotos: fd.get("autoriza_fotos") === "on",
        acepta_datos: true,
        nx_estudiante_id: nxEstudiante,
      })
      .select("id")
      .single();
    if (error || !data) return { error: "No se pudo guardar la inscripción. Intenta de nuevo en unos minutos." };
    id = data.id as string;

    after(async () => {
      // Respaldo en la hoja de Google del portal interno (si está conectado).
      await fetch(`${urlGerencia()}/api/respaldo`, { method: "POST" }).catch(() => undefined);
      // Aviso por correo a quien inscribió.
      if (f.tut_correo) {
        const { data: r } = await admin.from("ac_inscripciones").select("estado, grupo:ac_grupos!ac_inscripciones_grupo_id_fkey(programa, nombre, dias, horario, sede, edad_min, edad_max)").eq("id", id!).maybeSingle();
        const grupo = r?.grupo as unknown as Parameters<typeof textoGrupo>[0] & { programa: string } | null;
        const quien = esAdulto ? "Tu inscripción" : `La inscripción de ${f.est_nombres}`;
        await enviarCorreo({
          para: f.tut_correo,
          asunto: modalidad === "presencial" ? `${quien} en ASTRA Academy está recibida` : "Bienvenida a Nexus de ASTRA Bolivia",
          nombre: esAdulto ? f.est_nombres : f.tut_nombre.split(" ")[0],
          parrafos:
            modalidad === "presencial"
              ? [
                  `${quien} a ${programa} llegó bien.`,
                  grupo ? `Por ahora quedó en el grupo: ${textoGrupo(grupo)}. El equipo de ASTRA Academy te confirmará por WhatsApp.` : "En cuanto se abra un grupo para su edad y horario, el equipo de ASTRA Academy te escribirá por WhatsApp.",
                ]
              : ["La cuenta para los cursos en línea de Nexus ya está lista.", "Entra cuando quieras y elige tu primer curso: todos son gratis por ahora."],
          boton: modalidad === "virtual" ? { texto: "Ir a Nexus", url: urlSitio() } : undefined,
          nota: "Si no hiciste esta inscripción, responde a este correo y la borramos.",
        }).catch(() => undefined);
      }
    });
  }

  if (cuentaNueva) {
    const supabase = await crearCliente();
    await supabase.auth.signInWithPassword(cuentaNueva);
  }
  redirect(`/inscripcion/lista/${id}`);
}

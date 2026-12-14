"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { enviarCorreo } from "../correo";
import { obtenerSesion } from "../sesion";
import { urlGerencia, urlSitio } from "../sitio";
import { crearCliente, crearClienteAdmin } from "../supabase/server";
import { textoGrupoCompleto } from "../inscripcion";
import { ASTRA_HOUSE, COMO_NOS_CONOCIO, CURSOS, OTRO_COLEGIO, PARENTESCOS, esAstraHouse, nivelDeCurso } from "../inscripcion-opciones";

export type EstadoInscripcion = { error?: string };

const correoValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;
const texto = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

/**
 * Formulario de inscripción de ASTRA Academy (presencial o virtual). Lo guarda el servidor con la service role:
 * la tabla ac_inscripciones no acepta inserciones desde el navegador.
 * · Presencial → llega a la bandeja de Academy (portal interno) y la base lo ubica sola en un grupo.
 * · Virtual → además se crea (o se usa) su cuenta de ASTRA Academy para los cursos en línea.
 */
export async function inscribir(_: EstadoInscripcion, fd: FormData): Promise<EstadoInscripcion> {
  // Trampa para robots: un campo oculto que las personas no llenan.
  if (texto(fd, "sitio_web")) return { error: "No se pudo enviar. Intenta de nuevo." };

  const modalidad = texto(fd, "modalidad") === "virtual" ? "virtual" : texto(fd, "modalidad") === "presencial" ? "presencial" : "";
  if (!modalidad) return { error: "Elige si quieres clases presenciales o cursos virtuales." };
  // Lo presencial es solo para estudiantes de colegio (los inscribe su mamá, papá o tutor).
  const esAdulto = modalidad === "virtual" && texto(fd, "quien") === "yo";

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
  // Todo es obligatorio.
  if (!f.est_nombres || !f.est_apellidos) return { error: "Escribe los nombres y apellidos del estudiante." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.est_fecha_nacimiento)) return { error: "Escribe la fecha de nacimiento." };
  const anios = (Date.now() - new Date(f.est_fecha_nacimiento).getTime()) / (365.25 * 864e5);
  if (isNaN(anios) || anios < 3 || anios > 100) return { error: "Revisa la fecha de nacimiento." };
  if (esAdulto && anios < 18) return { error: "Si eres menor de 18 años, pide a tu mamá, papá o tutor que te inscriba." };
  if (!f.est_ciudad) return { error: "Escribe la ciudad." };
  if (!f.est_colegio) return { error: esAdulto ? "Escribe tu universidad, trabajo o institución." : "Elige o escribe el colegio." };
  if (esAdulto ? !f.est_curso : !CURSOS.includes(f.est_curso)) return { error: esAdulto ? "Escribe tu carrera u ocupación." : "Elige el curso." };
  if (!esAdulto && f.tut_nombre.length < 2) return { error: "Escribe el nombre de la mamá, papá o tutor." };
  if (!esAdulto && !PARENTESCOS.includes(f.tut_parentesco)) return { error: "Elige el parentesco." };
  const digitos = f.tut_celular.replace(/\D/g, "");
  if (digitos.length < 7 || digitos.length > 15) return { error: "Escribe un número de celular (WhatsApp) válido." };
  if (!correoValido(f.tut_correo)) return { error: "Escribe un correo válido." };
  if (!COMO_NOS_CONOCIO.includes(f.como_nos_conocio)) return { error: "Cuéntanos cómo nos conociste." };
  if (fd.get("acepto") !== "on") return { error: "Para inscribirte, acepta el uso de los datos." };

  const admin = crearClienteAdmin();
  let programa = "";
  let grupoPreferido: string | null = null;
  let nxEstudiante: string | null = null;
  let cuentaNueva: { email: string; password: string } | null = null;

  let salud = "";
  let autorizaFotos = false;
  if (modalidad === "presencial") {
    salud = texto(fd, "salud", 500);
    if (!salud) return { error: "Cuéntanos si tiene alergias o cuidados (o escribe «Ninguno»)." };
    const fotos = texto(fd, "autoriza_fotos");
    if (fotos !== "si" && fotos !== "no") return { error: "Responde si autorizas las fotos y videos." };
    autorizaFotos = fotos === "si";
    programa = "ASTRA Academy";
    grupoPreferido = texto(fd, "grupo_preferido_id", 40) || null;
    const esOtro = texto(fd, "colegio_opcion") === OTRO_COLEGIO;
    if (grupoPreferido) {
      // El horario elegido debe ser del colegio y nivel del estudiante, y seguir abierto.
      const { data: g } = await admin.from("ac_grupos").select("id, programa, colegio, nivel").eq("id", grupoPreferido).eq("abierto", true).maybeSingle();
      // Colegio con ASTRA: un grupo de su colegio. "Otro colegio": un grupo de ASTRA House.
      const sedeOk = esOtro ? esAstraHouse(g?.colegio ?? "") : g?.colegio.trim().toLowerCase() === f.est_colegio.toLowerCase();
      if (!g || !sedeOk || (g.nivel && g.nivel !== nivelDeCurso(f.est_curso))) {
        return { error: "Ese horario ya no está disponible para su colegio y curso. Elige otro." };
      }
      programa = (g.programa as string) || programa;
    } else {
      // Si hay horarios para su nivel (en su colegio o, si es "Otro colegio", en ASTRA House), hay que elegir uno.
      const { data: hay } = await admin.from("ac_grupos").select("id, nivel").eq("abierto", true).ilike("colegio", esOtro ? ASTRA_HOUSE : f.est_colegio);
      if ((hay ?? []).some((x) => !x.nivel || x.nivel === nivelDeCurso(f.est_curso))) return { error: "Elige el horario de su grupo." };
    }
  } else {
    programa = "Cursos en línea";
    const { user } = await obtenerSesion();
    if (user) {
      nxEstudiante = user.id;
      // Alguien del equipo con sesión: se crea su ficha de estudiante si no la tenía.
      await admin.from("nx_estudiantes").upsert({ id: user.id, email: user.email ?? "", nombre: `${f.est_nombres} ${f.est_apellidos}` }, { onConflict: "id", ignoreDuplicates: true });
    } else {
      const email = texto(fd, "cuenta_email").toLowerCase();
      const password = String(fd.get("cuenta_password") ?? "");
      if (!correoValido(email)) return { error: "Escribe el correo con el que el estudiante entrará a ASTRA Academy." };
      if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
      if (password.length > 72) return { error: "La contraseña es demasiado larga (máximo 72 caracteres)." };
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { nombre: `${f.est_nombres} ${f.est_apellidos}` },
      });
      if (error || !data.user) {
        if (error?.code === "email_exists" || error?.status === 422) return { error: "Ya hay una cuenta de ASTRA Academy con ese correo. Entra con tu contraseña y vuelve a este formulario." };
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
        est_fecha_nacimiento: f.est_fecha_nacimiento,
        est_correo: cuentaNueva?.email ?? "",
        es_adulto: esAdulto,
        modalidad,
        programa,
        grupo_preferido_id: grupoPreferido,
        salud,
        autoriza_fotos: autorizaFotos,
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
      {
        const { data: r } = await admin.from("ac_inscripciones").select("estado, grupo:ac_grupos!ac_inscripciones_grupo_id_fkey(colegio, nivel, nombre, dias, horario, sede, edad_min, edad_max)").eq("id", id!).maybeSingle();
        const grupo = r?.grupo as unknown as Parameters<typeof textoGrupoCompleto>[0] | null;
        const quien = esAdulto ? "Tu inscripción" : `La inscripción de ${f.est_nombres}`;
        await enviarCorreo({
          para: f.tut_correo,
          asunto: modalidad === "presencial" ? `${quien} en ASTRA Academy está recibida` : "Bienvenida a ASTRA Academy",
          nombre: esAdulto ? f.est_nombres : f.tut_nombre.split(" ")[0],
          parrafos:
            modalidad === "presencial"
              ? [
                  `${quien} a ASTRA Academy llegó bien.`,
                  grupo ? `Por ahora quedó en el grupo: ${textoGrupoCompleto(grupo)}. El equipo de ASTRA Academy te confirmará por WhatsApp.` : "En cuanto se abra un grupo para su edad y horario, el equipo de ASTRA Academy te escribirá por WhatsApp.",
                ]
              : ["La cuenta para los cursos en línea de ASTRA Academy ya está lista.", "Entra cuando quieras y elige tu primer curso: todos son gratis por ahora."],
          boton: modalidad === "virtual" ? { texto: "Ir a ASTRA Academy", url: urlSitio() } : undefined,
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

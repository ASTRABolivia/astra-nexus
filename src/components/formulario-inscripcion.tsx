"use client";

import { useActionState, useState, useTransition } from "react";
import { inscribir, type EstadoInscripcion } from "@/lib/acciones/inscripcion";
import { Mensaje } from "./formulario";
import { campo, etiqueta } from "./ui";

export type OpcionGrupo = { id: string; programa: string; texto: string };

const seccion = "rounded-3xl bg-white p-6 ring-1 ring-linea sm:p-8";
const tituloSeccion = "text-lg font-bold text-noche";
const opcional = <span className="font-normal text-gris">(opcional)</span>;

/**
 * Formulario único de inscripción: presencial (Academy) o virtual (Nexus).
 * No usa <form action>: así, si algo falla, lo escrito no se borra.
 */
export function FormularioInscripcion({ grupos, conSesion, correoSesion }: { grupos: OpcionGrupo[]; conSesion: boolean; correoSesion: string }) {
  const [estado, despachar] = useActionState<EstadoInscripcion, FormData>(inscribir, {});
  const [enviando, iniciar] = useTransition();
  const [modalidad, setModalidad] = useState<"" | "presencial" | "virtual">("");
  const [quien, setQuien] = useState<"hijo" | "yo">("hijo");
  const programas = [...new Set(grupos.map((g) => g.programa))];
  const [programa, setPrograma] = useState(programas.length === 1 ? programas[0] : "");
  const horarios = grupos.filter((g) => g.programa === programa);
  const adulto = quien === "yo";

  const tarjeta = (activa: boolean) =>
    `flex cursor-pointer flex-col gap-1 rounded-2xl p-5 text-left ring-2 transition ${
      activa ? "bg-noche text-white ring-noche" : "bg-white text-noche ring-linea hover:ring-noche"
    }`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        iniciar(() => despachar(fd));
      }}
      className="flex flex-col gap-5"
    >
      {/* Trampa para robots (las personas no la ven) */}
      <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <fieldset className={seccion}>
        <legend className="sr-only">Modalidad</legend>
        <p className={tituloSeccion}>1. ¿Cómo quieres aprender?</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className={tarjeta(modalidad === "presencial")}>
            <input type="radio" name="modalidad" value="presencial" required className="sr-only" onChange={() => setModalidad("presencial")} />
            <span className="text-base font-bold">Clases presenciales</span>
            <span className={`text-sm ${modalidad === "presencial" ? "text-claro" : "text-gris"}`}>
              Talleres y cursos de ASTRA Academy en nuestras sedes, con mentores del equipo.
            </span>
          </label>
          <label className={tarjeta(modalidad === "virtual")}>
            <input type="radio" name="modalidad" value="virtual" required className="sr-only" onChange={() => setModalidad("virtual")} />
            <span className="text-base font-bold">Cursos virtuales</span>
            <span className={`text-sm ${modalidad === "virtual" ? "text-claro" : "text-gris"}`}>
              Cursos en línea de Nexus, a tu ritmo y gratis por ahora.
            </span>
          </label>
        </div>
      </fieldset>

      {modalidad && (
        <>
          <fieldset className={seccion}>
            <legend className="sr-only">Estudiante</legend>
            <p className={tituloSeccion}>2. ¿Quién va a estudiar?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(
                [
                  ["hijo", "Mi hija, hijo o alguien a mi cargo"],
                  ["yo", "Yo (soy mayor de 18 años)"],
                ] as const
              ).map(([valor, texto]) => (
                <label
                  key={valor}
                  className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm font-semibold ring-1 transition ${
                    quien === valor ? "bg-noche text-dorado ring-noche" : "bg-white text-noche ring-linea hover:ring-noche"
                  }`}
                >
                  <input type="radio" name="quien" value={valor} checked={quien === valor} onChange={() => setQuien(valor)} className="sr-only" />
                  {texto}
                </label>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className={etiqueta}>
                Nombres
                <input name="est_nombres" required maxLength={80} autoComplete={adulto ? "given-name" : "off"} className={campo} />
              </label>
              <label className={etiqueta}>
                Apellidos
                <input name="est_apellidos" required maxLength={80} autoComplete={adulto ? "family-name" : "off"} className={campo} />
              </label>
              <label className={etiqueta}>
                Fecha de nacimiento {modalidad === "virtual" && opcional}
                <input name="est_fecha_nacimiento" type="date" required={modalidad === "presencial"} className={campo} />
              </label>
              <label className={etiqueta}>
                Ciudad
                <input name="est_ciudad" maxLength={80} autoComplete="address-level2" placeholder="Ej.: La Paz" className={campo} />
              </label>
              <label className={etiqueta}>
                {adulto ? "Universidad, trabajo o institución" : "Colegio"} {opcional}
                <input name="est_colegio" maxLength={120} className={campo} />
              </label>
              <label className={etiqueta}>
                {adulto ? "Carrera u ocupación" : "Curso"} {opcional}
                <input name="est_curso" maxLength={60} placeholder={adulto ? "" : "Ej.: 5to de primaria"} className={campo} />
              </label>
            </div>
          </fieldset>

          <fieldset className={seccion}>
            <legend className="sr-only">Contacto</legend>
            <p className={tituloSeccion}>{adulto ? "3. Tus datos de contacto" : "3. Mamá, papá o tutor"}</p>
            <p className="mt-1 text-sm text-gris">Te escribiremos por WhatsApp para confirmar la inscripción y avisarte de las clases.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {!adulto && (
                <>
                  <label className={etiqueta}>
                    Nombre completo
                    <input name="tut_nombre" required maxLength={120} autoComplete="name" className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Parentesco
                    <select name="tut_parentesco" required defaultValue="" className={campo}>
                      <option value="" disabled>
                        Elige…
                      </option>
                      {["Mamá", "Papá", "Tutor(a)", "Abuelo(a)", "Tío(a)", "Hermano(a)", "Otro"].map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              <label className={etiqueta}>
                Celular (WhatsApp)
                <input name="tut_celular" type="tel" required maxLength={30} autoComplete="tel" placeholder="Ej.: 70012345" className={campo} />
              </label>
              <label className={etiqueta}>
                Correo {opcional}
                <input name="tut_correo" type="email" maxLength={200} autoComplete="email" className={campo} />
              </label>
            </div>
          </fieldset>

          {modalidad === "presencial" ? (
            <fieldset className={seccion}>
              <legend className="sr-only">Programa</legend>
              <p className={tituloSeccion}>4. Programa y horario</p>
              {grupos.length ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className={etiqueta}>
                    Programa
                    <select name="programa" required value={programa} onChange={(e) => setPrograma(e.target.value)} className={campo}>
                      <option value="" disabled>
                        Elige…
                      </option>
                      {programas.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                  <label className={etiqueta}>
                    Horario que prefieres
                    <select name="grupo_preferido_id" required disabled={!programa} defaultValue="" key={programa} className={campo}>
                      <option value="" disabled>
                        {programa ? "Elige…" : "Primero elige el programa"}
                      </option>
                      {horarios.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.texto}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : (
                <>
                  <p className="mt-2 rounded-xl bg-fondo px-4 py-3 text-sm text-gris">
                    Ahora no hay grupos con inscripciones abiertas. Déjanos tus datos y te escribiremos cuando se abra uno.
                  </p>
                  <label className={`${etiqueta} mt-4`}>
                    ¿Qué te gustaría aprender?
                    <input name="programa" required maxLength={120} placeholder="Ej.: Cohetería, astronomía…" className={campo} />
                  </label>
                </>
              )}
              <label className={`${etiqueta} mt-4`}>
                Salud: alergias o cuidados que debamos saber {opcional}
                <textarea name="salud" rows={2} maxLength={500} className={campo} />
              </label>
              <label className="mt-4 flex items-start gap-2.5 text-sm text-noche">
                <input type="checkbox" name="autoriza_fotos" className="mt-0.5 size-4 accent-noche" />
                <span>Autorizo que ASTRA publique fotos o videos de las clases donde aparezca el estudiante.</span>
              </label>
            </fieldset>
          ) : (
            <fieldset className={seccion}>
              <legend className="sr-only">Cuenta de Nexus</legend>
              <p className={tituloSeccion}>4. Cuenta para entrar a Nexus</p>
              {conSesion ? (
                <p className="mt-2 text-sm text-gris">
                  Ya entraste con <strong className="text-noche">{correoSesion}</strong>: los cursos quedarán en esa cuenta.
                </p>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className={etiqueta}>
                    Correo para entrar
                    <input name="cuenta_email" type="email" required maxLength={200} autoComplete="email" className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Contraseña <span className="font-normal text-gris">(mínimo 8 caracteres)</span>
                    <input name="cuenta_password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={campo} />
                  </label>
                </div>
              )}
            </fieldset>
          )}

          <fieldset className={seccion}>
            <legend className="sr-only">Para terminar</legend>
            <p className={tituloSeccion}>5. Para terminar</p>
            <label className={`${etiqueta} mt-4 sm:max-w-sm`}>
              ¿Cómo nos conociste? {opcional}
              <select name="como_nos_conocio" defaultValue="" className={campo}>
                <option value="">—</option>
                {["Facebook", "Instagram", "TikTok", "WhatsApp", "En el colegio", "Un amigo o familiar", "Un evento de ASTRA", "Otro"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="mt-5 flex items-start gap-2.5 text-sm text-noche">
              <input type="checkbox" name="acepto" required className="mt-0.5 size-4 accent-noche" />
              <span>
                Acepto que ASTRA Bolivia guarde estos datos para organizar las clases y comunicarse conmigo.
                {!adulto && " Soy la madre, padre o tutor del estudiante."}
              </span>
            </label>
            <button
              type="submit"
              disabled={enviando}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-rojo px-6 text-base font-bold text-white transition hover:bg-[#9a352f] disabled:opacity-60 sm:w-auto"
            >
              {enviando ? "Enviando…" : modalidad === "presencial" ? "Enviar inscripción" : "Crear cuenta e inscribirme"}
            </button>
            <Mensaje estado={estado} />
          </fieldset>
        </>
      )}
    </form>
  );
}

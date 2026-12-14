"use client";

import { useActionState, useState, useTransition } from "react";
import { inscribir, type EstadoInscripcion } from "@/lib/acciones/inscripcion";
import {
  ASTRA_HOUSE,
  COMO_NOS_CONOCIO,
  CURSOS,
  NIVELES,
  OFERTAS,
  OTRO_COLEGIO,
  PARENTESCOS,
  cursosDelGrupo,
  edadAceptada,
  edadDe,
  esAstraHouse,
  gruposPara,
  nivelDeCurso,
  textoEdades,
  type GrupoOpcion,
  type Oferta,
} from "@/lib/inscripcion-opciones";
import { Mensaje } from "./formulario";
import { campo, etiqueta } from "./ui";


const seccion = "rounded-3xl bg-white p-6 ring-1 ring-linea sm:p-8";
const tituloSeccion = "text-lg font-bold text-noche";

/**
 * Formulario único de inscripción: presencial (en los colegios donde ya trabajamos) o virtual (cursos en línea).
 * Todos los datos son obligatorios. No usa <form action>: así, si algo falla, lo escrito no se borra.
 */
export function FormularioInscripcion({ grupos, conSesion, correoSesion }: { grupos: GrupoOpcion[]; conSesion: boolean; correoSesion: string }) {
  const [estado, despachar] = useActionState<EstadoInscripcion, FormData>(inscribir, {});
  const [enviando, iniciar] = useTransition();
  const [modalidad, setModalidad] = useState<"" | "presencial" | "virtual">("");
  const [quien, setQuien] = useState<"hijo" | "yo">("hijo");
  const [colegio, setColegio] = useState("");
  const [curso, setCurso] = useState("");
  const [oferta, setOferta] = useState<Oferta | "">("");
  const [nacimiento, setNacimiento] = useState("");

  // Lo presencial es solo para estudiantes de colegio: "yo (adulto)" queda para los cursos virtuales.
  const adulto = modalidad === "virtual" && quien === "yo";
  const taller = oferta === "taller";
  // Colegios de la lista: los que tienen cursos modulares; para talleres, todos los que conocemos.
  // ASTRA House no se elige como colegio: es a donde van quienes eligen "Otro colegio".
  const colegios = [
    ...new Set(grupos.filter((g) => taller || g.tipo === "modular").map((g) => g.colegio).filter((c) => c && !esAstraHouse(c))),
  ].sort((a, b) => a.localeCompare(b, "es"));
  const nivel = nivelDeCurso(curso);
  const otroColegio = colegio === OTRO_COLEGIO;
  const sede = otroColegio ? ASTRA_HOUSE : colegio;
  const anios = edadDe(nacimiento);
  const horarios = oferta && curso ? gruposPara(grupos, oferta, colegio, otroColegio, curso) : [];
  const conEdad = horarios.filter((g) => edadAceptada(g, anios));

  const tarjeta = (activa: boolean) =>
    `flex cursor-pointer flex-col gap-1 rounded-2xl p-5 text-left ring-2 transition ${
      activa ? "bg-noche text-white ring-noche" : "bg-white text-noche ring-linea hover:ring-verde"
    }`;
  const chip = (activa: boolean) =>
    `inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm font-semibold ring-1 transition ${
      activa ? "bg-noche text-white ring-noche" : "bg-white text-noche ring-linea hover:ring-verde"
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
              Cursos modulares y talleres en tu colegio o en ASTRA House, con los mentores de ASTRA Academy.
            </span>
          </label>
          <label className={tarjeta(modalidad === "virtual")}>
            <input type="radio" name="modalidad" value="virtual" required className="sr-only" onChange={() => setModalidad("virtual")} />
            <span className="text-base font-bold">Cursos virtuales</span>
            <span className={`text-sm ${modalidad === "virtual" ? "text-claro" : "text-gris"}`}>
              Cursos en línea de ASTRA Academy, a tu ritmo y gratis por ahora.
            </span>
          </label>
        </div>
        {modalidad === "presencial" && (
          <div className="mt-6">
            <p className="text-sm font-semibold text-noche">¿Qué clase presencial quieres?</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {OFERTAS.map((o) => (
                <label key={o.clave} className={tarjeta(oferta === o.clave)}>
                  <input
                    type="radio"
                    name="oferta"
                    value={o.clave}
                    required
                    checked={oferta === o.clave}
                    className="sr-only"
                    onChange={() => {
                      setOferta(o.clave);
                      if (colegio && colegio !== OTRO_COLEGIO && o.clave === "modular" && !grupos.some((g) => g.tipo === "modular" && g.colegio === colegio)) setColegio("");
                    }}
                  />
                  <span className="text-base font-bold">{o.nombre}</span>
                  <span className={`text-sm ${oferta === o.clave ? "text-claro" : "text-gris"}`}>{o.descripcion}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </fieldset>

      {modalidad && (modalidad === "virtual" || oferta) && (
        <>
          <fieldset className={seccion}>
            <legend className="sr-only">Estudiante</legend>
            <p className={tituloSeccion}>2. Datos del estudiante</p>
            {modalidad === "virtual" && (
              <div className="mt-3 flex flex-wrap gap-2">
                {(
                  [
                    ["hijo", "Inscribo a mi hija, hijo o alguien a mi cargo"],
                    ["yo", "Me inscribo yo (mayor de 18 años)"],
                  ] as const
                ).map(([valor, texto]) => (
                  <label key={valor} className={chip(quien === valor)}>
                    <input type="radio" name="quien" value={valor} checked={quien === valor} onChange={() => setQuien(valor)} className="sr-only" />
                    {texto}
                  </label>
                ))}
              </div>
            )}
            {!adulto && <input type="hidden" name="quien" value="hijo" />}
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
                Fecha de nacimiento
                <input name="est_fecha_nacimiento" type="date" required value={nacimiento} onChange={(e) => setNacimiento(e.target.value)} className={campo} />
              </label>
              <label className={etiqueta}>
                Ciudad
                <input name="est_ciudad" required maxLength={80} autoComplete="address-level2" placeholder="Ej.: Cochabamba" className={campo} />
              </label>
              {adulto ? (
                <>
                  <label className={etiqueta}>
                    Universidad, trabajo o institución
                    <input name="est_colegio" required maxLength={120} className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Carrera u ocupación
                    <input name="est_curso" required maxLength={60} className={campo} />
                  </label>
                </>
              ) : (
                <>
                  <label className={etiqueta}>
                    Colegio
                    {colegios.length ? (
                      <select name="colegio_opcion" required value={colegio} onChange={(e) => setColegio(e.target.value)} className={campo}>
                        <option value="" disabled>
                          Elige su colegio…
                        </option>
                        {colegios.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                        <option value={OTRO_COLEGIO}>Otro colegio</option>
                      </select>
                    ) : (
                      <input type="hidden" name="colegio_opcion" value={OTRO_COLEGIO} />
                    )}
                    {(otroColegio || !colegios.length) && (
                      <input name="est_colegio" required maxLength={120} placeholder="Nombre del colegio" className={campo} />
                    )}
                    {!otroColegio && colegios.length > 0 && <input type="hidden" name="est_colegio" value={colegio} />}
                  </label>
                  <label className={etiqueta}>
                    Curso
                    <select name="est_curso" required value={curso} onChange={(e) => setCurso(e.target.value)} className={campo}>
                      <option value="" disabled>
                        Elige el curso…
                      </option>
                      {CURSOS.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </div>
          </fieldset>

          <fieldset className={seccion}>
            <legend className="sr-only">Contacto</legend>
            <p className={tituloSeccion}>{adulto ? "3. Tus datos de contacto" : "3. Mamá, papá o tutor"}</p>
            <p className="mt-1 text-sm text-gris">Te escribiremos por WhatsApp y por correo para confirmar la inscripción.</p>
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
                      {PARENTESCOS.map((p) => (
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
                Correo
                <input name="tut_correo" type="email" required maxLength={200} autoComplete="email" className={campo} />
              </label>
            </div>
          </fieldset>

          {modalidad === "presencial" ? (
            <fieldset className={seccion}>
              <legend className="sr-only">Horario</legend>
              <p className={tituloSeccion}>{taller ? "4. Elige el taller" : otroColegio ? "4. Horario en ASTRA House" : "4. Horario en su colegio"}</p>
              {!colegio || !curso ? (
                <p className="mt-2 text-sm text-gris">
                  Elige primero el colegio y el curso: aquí aparecerán {taller ? "los talleres para su curso" : "los horarios de su grupo"}.
                </p>
              ) : horarios.length ? (
                <div className="mt-4 grid gap-3">
                  {otroColegio && !taller && (
                    <p className="rounded-2xl bg-cielo px-4 py-3 text-sm text-noche">
                      Como su colegio no está entre los que visitamos, las clases son en <strong>ASTRA House</strong>, las oficinas de ASTRA Bolivia, junto
                      a estudiantes de otros colegios.
                    </p>
                  )}
                  <p className="text-sm text-gris">
                    {taller ? (
                      <>
                        Talleres para <strong className="text-noche">{curso}</strong>:
                      </>
                    ) : (
                      <>
                        Grupos de <strong className="text-noche">{sede}</strong> para {nivel ? NIVELES[nivel] : curso}:
                      </>
                    )}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {horarios.map((g) => {
                      const edadOk = edadAceptada(g, anios);
                      const filas = [
                        ["Días", g.dias || "Por confirmar"],
                        ["Horario", g.horario || "Por confirmar"],
                        ["Lugar", [g.colegio, g.sede].filter(Boolean).join(" · ") || "Por confirmar"],
                        ["Cursos", cursosDelGrupo(g)],
                        ["Edades", textoEdades(g)],
                        ["Empieza", g.inicio ? new Date(`${g.inicio}T12:00:00`).toLocaleDateString("es-BO", { day: "numeric", month: "long" }) : ""],
                        ["Termina", g.fin ? new Date(`${g.fin}T12:00:00`).toLocaleDateString("es-BO", { day: "numeric", month: "long" }) : ""],
                      ].filter(([, v]) => v);
                      return (
                        <label
                          key={g.id}
                          className={`relative flex flex-col rounded-2xl bg-white p-5 ring-1 ring-linea transition has-[:checked]:bg-cielo has-[:checked]:ring-2 has-[:checked]:ring-verde ${
                            edadOk ? "cursor-pointer hover:ring-verde" : "cursor-not-allowed opacity-55"
                          }`}
                        >
                          <input
                            type="radio"
                            name="grupo_preferido_id"
                            value={g.id}
                            required
                            disabled={!edadOk}
                            defaultChecked={conEdad.length === 1 && conEdad[0].id === g.id}
                            className="peer absolute top-5 right-5 size-5 accent-noche"
                          />
                          <span className={`text-[11px] font-bold uppercase tracking-wide ${g.tipo === "taller" ? "text-rojo" : "text-verde-oscuro"}`}>
                            {g.tipo === "taller" ? "Taller" : "Curso modular"}
                          </span>
                          {/* Taller: su nombre (el que le puso Academy) es el título; debajo, el taller o evento al que pertenece. */}
                          <span className="mt-1 pr-8 text-lg font-bold leading-snug text-noche">
                            {g.nombre || (g.tipo === "taller" ? g.taller || "Taller" : "Grupo")}
                          </span>
                          {g.tipo === "taller" && g.taller && g.nombre && g.taller !== g.nombre && <span className="text-sm font-semibold text-gris">{g.taller}</span>}
                          <dl className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1 text-sm">
                            {filas.map(([k, v]) => (
                              <div key={k} className="contents">
                                <dt className="text-gris">{k}</dt>
                                <dd className="font-semibold text-noche">{v}</dd>
                              </div>
                            ))}
                          </dl>
                          {!edadOk && <span className="mt-3 text-xs font-semibold text-rojo">No corresponde a la edad del estudiante.</span>}
                        </label>
                      );
                    })}
                  </div>
                  {!conEdad.length && (
                    <p className="rounded-2xl bg-cielo px-4 py-3 text-sm text-noche">
                      Ninguno es para su edad todavía. Envía la inscripción y quedará en la lista de espera: te avisaremos apenas se abra uno.
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-3 rounded-2xl bg-cielo px-4 py-3 text-sm text-noche">
                  {taller
                    ? `Todavía no hay un taller abierto para ${curso}. Envía la inscripción y quedará en la lista de espera: te avisaremos apenas se abra.`
                    : `Todavía no hay un grupo ${otroColegio ? "en ASTRA House" : `de ${colegio}`} para ${nivel ? NIVELES[nivel] : "su curso"}. Envía la inscripción y quedará en la lista de espera: te avisaremos apenas se abra.`}
                </p>
              )}
              <label className={`${etiqueta} mt-5`}>
                Salud: alergias o cuidados que debamos saber
                <textarea name="salud" required rows={2} maxLength={500} placeholder="Si no tiene ninguno, escribe «Ninguno»" className={campo} />
              </label>
              <fieldset className="mt-5">
                <legend className="text-sm font-medium text-noche">¿Autoriza que ASTRA publique fotos o videos de las clases donde aparezca el estudiante?</legend>
                <div className="mt-2 flex gap-2">
                  {(["si", "no"] as const).map((v) => (
                    <label key={v} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold text-noche ring-1 ring-linea has-[:checked]:bg-noche has-[:checked]:text-white">
                      <input type="radio" name="autoriza_fotos" value={v} required className="sr-only" />
                      {v === "si" ? "Sí, autorizo" : "No"}
                    </label>
                  ))}
                </div>
              </fieldset>
            </fieldset>
          ) : (
            <fieldset className={seccion}>
              <legend className="sr-only">Cuenta de ASTRA Academy</legend>
              <p className={tituloSeccion}>4. Cuenta para entrar a ASTRA Academy</p>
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
              ¿Cómo nos conociste?
              <select name="como_nos_conocio" required defaultValue="" className={campo}>
                <option value="" disabled>
                  Elige…
                </option>
                {COMO_NOS_CONOCIO.map((o) => (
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
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-noche px-6 text-base font-bold text-white transition hover:bg-noche-suave disabled:opacity-60 sm:w-auto"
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

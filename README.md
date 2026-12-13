# Nexus · Cursos en línea de ASTRA Bolivia

Plataforma pública de cursos en línea de ASTRA Bolivia (abierta a todos, gratis por ahora). Vive en **astrabolivia.org/academy** y Google la puede indexar (metadatos y `/academy/sitemap.xml`).

- **Comparte la base de datos** con el Portal de Gerencia (mismo proyecto de Supabase, tablas `nx_*`).
  La migración está en el repo del portal: `supabase/migraciones/2026-12-13-v4.1-nexus.sql` (reemplaza a la V4.0, que usaba `aca_*`).
- **Los cursos se gestionan en el portal interno**, pestaña **Nexus** (la usan el área Academy y el admin) (crear cursos, módulos, lecciones, videos, materiales, publicar).
  Aquí solo está lo de los estudiantes.
- Más adelante, la app móvil usará estas mismas tablas y permisos.

## Qué hace

- **Catálogo público** de cursos publicados, con búsqueda y filtro por tema.
- **Página del curso** con su temario. Las lecciones de *vista previa* se ven sin cuenta.
- **Cuenta de estudiante**: registro gratis (nombre, correo, contraseña, ciudad), entrar y "olvidé mi contraseña" (llega por el Gmail de ASTRA).
- **Aula**: el video se ve **dentro de ASTRA Academy**, con el texto de la lección, los materiales, "Marcar como completada", y el temario con la barra de avance.
  Al terminar el video, la lección se marca sola.
- **Mi aprendizaje**: los cursos de cada estudiante y su avance.
- Las personas del equipo de ASTRA pueden entrar con su misma cuenta e inscribirse. Si son del área Academy, ven "Gestionar cursos" (lleva a la pestaña Nexus del portal interno).

## Videos

- **Etapa 1 (ahora, para la demo): YouTube "No listado"**, en el canal de ASTRA Bolivia. El docente pega el enlace en la lección.
  El estudiante lo ve dentro de ASTRA Academy (sin videos sugeridos de otros canales). Límite: quien consiga el enlace puede verlo en YouTube.
- **Etapa 2: Bunny Stream** (videos protegidos, sin marca de YouTube, calidad según la conexión). La base ya tiene `nx_videos` para eso;
  se cambia el componente `src/components/reproductor-youtube.tsx` por el de Bunny.

## Dónde se guarda cada cosa

| Contenido | Dónde |
|---|---|
| Cursos, temario, textos, inscripciones y avance | Base de Supabase (la del portal), tablas `nx_*` |
| Portadas | Supabase Storage, bucket `nexus-portadas` (público) |
| PDF y materiales | Supabase Storage, bucket `nexus-materiales` (solo inscritos y equipo del curso) |
| Videos | YouTube "No listado" (etapa 1) → Bunny Stream (etapa 2) |

## Variables (Vercel → Settings → Environment Variables, Production y Preview)

| Variable | Tipo | Uso |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Config | La misma del portal |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Config | La misma del portal |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret | Crear cuentas de estudiante y enlaces de contraseña |
| `GMAIL_USUARIO` / `GMAIL_CLAVE_APP` | Config / Secret | Correo de "olvidé mi contraseña" (los mismos del portal) |
| `DOMINIOS_PERMITIDOS` | Config | `astrabolivia.org,www.astrabolivia.org` |

`URL_SITIO` y `URL_GERENCIA` son opcionales (por defecto, astrabolivia.org/academy y /gerencia).

## Cómo funciona el registro

La cuenta la crea el servidor (con la clave secreta), no el navegador. Por eso en Supabase **sigue apagado**
"Allow new users to sign up": nadie puede crear una cuenta del equipo por su cuenta. La base ve que la cuenta no viene
del portal de gerencia y le crea su ficha de estudiante (`nx_estudiantes`), sin acceso a nada del equipo.

## En tu computadora

```bash
npm install
npm run dev
```

Abre http://localhost:3001/academy (con `.env.local` apuntando a un Supabase de prueba).

## Notas técnicas

- Next.js 15 + Supabase + Tailwind 4, igual que el portal. `basePath: "/academy"`, puerto 3001, región `gru1` (São Paulo, junto a Supabase).
- El Portal de Gerencia muestra este proyecto en `/academy` con un rewrite (`URL_ACADEMY` en el portal). La sesión es la misma en los dos.
- Si se crea una tabla nueva, hay que darle sus `grant` (este proyecto de Supabase no los da solo).

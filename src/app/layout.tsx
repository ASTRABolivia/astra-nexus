import type { Metadata } from "next";
import "@fontsource-variable/outfit";
import "./globals.css";
import { Encabezado } from "@/components/encabezado";
import { Pie } from "@/components/pie";

// Dirección pública (para Google y para compartir en redes): astrabolivia.org/nexus.
const sitio = (process.env.URL_SITIO ?? "https://astrabolivia.org/nexus").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(`${sitio}/`),
  title: { default: "Nexus · Cursos en línea de ciencia del espacio | ASTRA Bolivia", template: "%s · Nexus de ASTRA Bolivia" },
  description:
    "Nexus es la plataforma de cursos en línea de ASTRA Bolivia: astronomía, cohetería y ciencias planetarias, en español y hechos en Bolivia. Gratis para empezar.",
  applicationName: "Nexus · ASTRA Bolivia",
  keywords: ["cursos en línea", "astronomía", "cohetería", "ciencias planetarias", "Bolivia", "ASTRA Bolivia", "divulgación científica"],
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "es_BO",
    siteName: "Nexus · ASTRA Bolivia",
    url: `${sitio}/`,
    title: "Nexus · Cursos en línea de ciencia del espacio",
    description: "Astronomía, cohetería y ciencias planetarias en español, hechos en Bolivia por ASTRA. Gratis para empezar.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col bg-fondo font-sans text-tinta">
        <Encabezado />
        <div className="flex-1">{children}</div>
        <Pie />
      </body>
    </html>
  );
}

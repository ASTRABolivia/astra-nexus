import type { Metadata } from "next";
import "@fontsource-variable/outfit";
import "./globals.css";
import { Encabezado } from "@/components/encabezado";
import { Pie } from "@/components/pie";
import { BarraAstra } from "@/components/barra-astra";

// Dirección pública (para Google y para compartir en redes): astrabolivia.org/academy.
const sitio = (process.env.URL_SITIO ?? "https://astrabolivia.org/academy").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(`${sitio}/`),
  title: { default: "ASTRA Academy · Cursos de ciencia del espacio | by ASTRA Bolivia", template: "%s · ASTRA Academy" },
  description:
    "ASTRA Academy es la plataforma de cursos de ASTRA Bolivia: astronomía, cohetería y ciencias planetarias, en español y hechos en Bolivia. Gratis para empezar.",
  applicationName: "ASTRA Academy by ASTRA Bolivia",
  keywords: ["cursos en línea", "astronomía", "cohetería", "ciencias planetarias", "Bolivia", "ASTRA Bolivia", "divulgación científica"],
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "es_BO",
    siteName: "ASTRA Academy by ASTRA Bolivia",
    url: `${sitio}/`,
    title: "ASTRA Academy · Cursos de ciencia del espacio",
    description: "Astronomía, cohetería y ciencias planetarias en español, hechos en Bolivia por ASTRA. Gratis para empezar.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col bg-fondo font-sans text-tinta">
        {/* ASTRA Bolivia arriba y Academy debajo: las dos quedan fijas al bajar. */}
        <div className="sticky top-0 z-20">
          <BarraAstra />
          <Encabezado />
        </div>
        <div className="flex-1">{children}</div>
        <Pie />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "@fontsource-variable/outfit";
import "./globals.css";
import { Encabezado } from "@/components/encabezado";
import { Pie } from "@/components/pie";

export const metadata: Metadata = {
  title: { default: "ASTRA Academy · Cursos de ciencia del espacio", template: "%s · ASTRA Academy" },
  description: "Cursos en línea y gratuitos de astronomía, cohetería y ciencias planetarias, hechos en Bolivia por ASTRA.",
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

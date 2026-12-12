import Link from "next/link";
import { botonPrincipal } from "@/components/ui";

export default function NoEncontrado() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="titulo-astra text-5xl">404</p>
      <p className="mt-4 text-lg text-gris">Esta página se perdió en el espacio.</p>
      <Link href="/" className={`${botonPrincipal} mt-8`}>Ver los cursos</Link>
    </main>
  );
}

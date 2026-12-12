import { NextResponse } from "next/server";
import { crearCliente } from "@/lib/supabase/server";
import { urlSitio } from "@/lib/sitio";

export async function POST() {
  const supabase = await crearCliente();
  await supabase.auth.signOut();
  return NextResponse.redirect(`${urlSitio()}/`, 303);
}

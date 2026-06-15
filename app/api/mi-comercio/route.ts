import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "");

  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);

  if (userError || !userData.user) {
    return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
  }

  const { data: comercio, error: comercioError } = await supabaseAdmin
    .from("comercios")
    .select("id,nombre_negocio,email,whatsapp,direccion,venta_online,ciudad,plan")
    .eq("user_id", userData.user.id)
    .single();

  if (comercioError || !comercio) {
    return NextResponse.json(
      { error: "No hay comercio asociado a este usuario" },
      { status: 404 }
    );
  }

  return NextResponse.json(comercio);
}
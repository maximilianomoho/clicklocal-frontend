import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { obtenerComercioDesdeRequest } from "@/lib/authComercio";

export async function GET(request: Request) {
  const auth = await obtenerComercioDesdeRequest(request);

  if (auth.error || !auth.comercio) {
    return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("listas_buscables")
    .select("id,producto_categoria,atributos_texto,activa,ciudad")
    .eq("comercio_id", auth.comercio.id)
    .order("producto_categoria", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const auth = await obtenerComercioDesdeRequest(request);

  if (auth.error || !auth.comercio) {
    return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
  }

  const body = await request.json();

  const productoCategoria = String(body.producto_categoria || "").trim();
  const atributosTexto = String(body.atributos_texto || "").trim();
  const activa = body.activa !== false;

  if (!productoCategoria) {
    return NextResponse.json({ error: "Producto o categoría es obligatorio" }, { status: 400 });
  }

  if (!atributosTexto) {
    return NextResponse.json({ error: "Los atributos son obligatorios" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("listas_buscables")
    .insert({
      comercio_id: auth.comercio.id,
      producto_categoria: productoCategoria,
      atributos_texto: atributosTexto,
      ciudad: auth.comercio.ciudad || "Paraná",
      activa,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

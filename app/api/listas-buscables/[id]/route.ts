import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { obtenerComercioDesdeRequest } from "@/lib/authComercio";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await obtenerComercioDesdeRequest(request);

  if (auth.error || !auth.comercio) {
    return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
  }

  const { id } = await context.params;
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
    .update({
      producto_categoria: productoCategoria,
      atributos_texto: atributosTexto,
      activa,
    })
    .eq("id", id)
    .eq("comercio_id", auth.comercio.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await obtenerComercioDesdeRequest(request);

  if (auth.error || !auth.comercio) {
    return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
  }

  const { id } = await context.params;

  const { data, error } = await supabaseAdmin
    .from("listas_buscables")
    .delete()
    .eq("id", id)
    .eq("comercio_id", auth.comercio.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { obtenerComercioDesdeRequest } from "@/lib/authComercio";

function convertirPrecio(valor: unknown) {
  if (valor === null || valor === undefined) return null;

  const texto = String(valor).trim();

  if (!texto) return null;

  const normalizado = texto.replace(/\./g, "").replace(",", ".");
  const numero = Number(normalizado);

  if (Number.isNaN(numero)) {
    throw new Error("Precio inválido");
  }

  return numero;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await obtenerComercioDesdeRequest(request);

    if (auth.error || !auth.comercio) {
      return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
    }

    const { id } = await context.params;
    const body = await request.json();

    const nombre = String(body.nombre || "").trim();

    if (!nombre) {
      return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
    }

    const precio = convertirPrecio(body.precio);
    const descripcionTexto = String(body.descripcion || "").trim();

    const { data, error } = await supabaseAdmin
      .from("publicaciones")
      .update({
        nombre,
        precio,
        descripcion: descripcionTexto || null,
        activa: Boolean(body.activa),
      })
      .eq("id", id)
      .eq("comercio_id", auth.comercio.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado";
    return NextResponse.json({ error: message }, { status: 500 });
  }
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
    .from("publicaciones")
    .update({
      activa: false,
      eliminada: true,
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
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { obtenerComercioDesdeRequest } from "@/lib/authComercio";

const BUCKET_PUBLICACIONES = process.env.BUCKET_PUBLICACIONES || "publicaciones";

function limpiarNombre(texto: string) {
  return (
    texto
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ñ/g, "n")
      .replace(/[^a-z0-9\s_-]/g, "")
      .replace(/\s+/g, "_")
      .slice(0, 60) || "publicacion"
  );
}

function convertirPrecio(valor: FormDataEntryValue | null) {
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

export async function GET(request: Request) {
  const auth = await obtenerComercioDesdeRequest(request);

  if (auth.error || !auth.comercio) {
    return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("publicaciones")
    .select("id,nombre,precio,descripcion,imagen_url,activa,eliminada,fecha_publicacion")
    .eq("comercio_id", auth.comercio.id)
    .eq("eliminada", false)
    .order("fecha_publicacion", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  try {
    const auth = await obtenerComercioDesdeRequest(request);

    if (auth.error || !auth.comercio) {
      return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
    }

    const formData = await request.formData();

    const nombre = String(formData.get("nombre") || "").trim();
    const descripcionTexto = String(formData.get("descripcion") || "").trim();
    const activa = String(formData.get("activa") || "true") === "true";
    const archivo = formData.get("imagen");

    if (!nombre) {
      return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
    }

    if (!(archivo instanceof File)) {
      return NextResponse.json({ error: "Falta imagen" }, { status: 400 });
    }

    const precio = convertirPrecio(formData.get("precio"));
    const descripcion = descripcionTexto || null;

    const comercioSlug = limpiarNombre(auth.comercio.nombre_negocio);
    const publicacionSlug = limpiarNombre(nombre);
    const archivoNombre = `${comercioSlug}/${publicacionSlug}_${crypto.randomUUID().slice(0, 8)}.jpg`;

    const arrayBuffer = await archivo.arrayBuffer();
    const imagenBuffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET_PUBLICACIONES)
      .upload(archivoNombre, imagenBuffer, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(BUCKET_PUBLICACIONES)
      .getPublicUrl(archivoNombre);

    const { data: publicacion, error: insertError } = await supabaseAdmin
      .from("publicaciones")
      .insert({
        comercio_id: auth.comercio.id,
        nombre,
        precio,
        descripcion,
        imagen_url: publicUrlData.publicUrl,
        ciudad: auth.comercio.ciudad || "Paraná",
        activa,
        eliminada: false,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json(publicacion);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
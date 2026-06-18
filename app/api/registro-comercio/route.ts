import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

function limpiarTexto(valor: unknown) {
  return String(valor || "").trim();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const nombreNegocio = limpiarTexto(body.nombre_negocio);
    const email = limpiarTexto(body.email).toLowerCase();
    const password = limpiarTexto(body.password);
    const repetirPassword = limpiarTexto(body.repetir_password);
    const whatsapp = limpiarTexto(body.whatsapp);
    const direccion = limpiarTexto(body.direccion);
    const ciudad = limpiarTexto(body.ciudad) || "Paraná";
    const categoria = limpiarTexto(body.categoria);
    const descripcion = limpiarTexto(body.descripcion);
    const ventaOnline = Boolean(body.venta_online);

    if (!nombreNegocio) {
      return NextResponse.json({ error: "El nombre del negocio es obligatorio" }, { status: 400 });
    }

    if (!email) {
      return NextResponse.json({ error: "El email es obligatorio" }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ error: "La contraseña debe tener al menos 6 caracteres" }, { status: 400 });
    }

    if (password !== repetirPassword) {
      return NextResponse.json({ error: "Las contraseñas no coinciden" }, { status: 400 });
    }

    if (!whatsapp) {
      return NextResponse.json({ error: "El WhatsApp es obligatorio" }, { status: 400 });
    }

    const { data: existente } = await supabaseAdmin
      .from("comercios")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existente) {
      return NextResponse.json({ error: "Ya existe un comercio registrado con ese email" }, { status: 409 });
    }

    const { data: userData, error: userError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        nombre_negocio: nombreNegocio,
        rol: "comercio",
      },
    });

    if (userError || !userData.user) {
      return NextResponse.json(
        { error: userError?.message || "No se pudo crear el usuario" },
        { status: 500 }
      );
    }

    const { data: comercio, error: comercioError } = await supabaseAdmin
      .from("comercios")
      .insert({
        user_id: userData.user.id,
        nombre_negocio: nombreNegocio,
        email,
        whatsapp,
        direccion: direccion || null,
        venta_online: ventaOnline,
        ciudad,
        categoria: categoria || null,
        descripcion: descripcion || null,
        plan: "gratis",
        estado_plan: "activo",
        activo: true,
      })
      .select()
      .single();

    if (comercioError) {
      return NextResponse.json(
        { error: comercioError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      comercio,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
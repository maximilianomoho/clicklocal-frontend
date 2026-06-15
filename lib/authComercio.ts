import { supabaseAdmin } from "@/lib/supabaseAdmin";

export type ComercioLogueado = {
  id: string;
  nombre_negocio: string;
  email: string | null;
  whatsapp: string;
  direccion: string | null;
  venta_online: boolean;
  ciudad: string;
  plan: string;
};

export async function obtenerComercioDesdeRequest(request: Request): Promise<{
  comercio?: ComercioLogueado;
  error?: string;
  status?: number;
}> {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return { error: "No autorizado", status: 401 };
  }

  const token = authHeader.replace("Bearer ", "");

  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);

  if (userError || !userData.user) {
    return { error: "Sesión inválida", status: 401 };
  }

  const { data: comercio, error: comercioError } = await supabaseAdmin
    .from("comercios")
    .select("id,nombre_negocio,email,whatsapp,direccion,venta_online,ciudad,plan")
    .eq("user_id", userData.user.id)
    .single();

  if (comercioError || !comercio) {
    return { error: "No hay comercio asociado a este usuario", status: 404 };
  }

  return { comercio };
}
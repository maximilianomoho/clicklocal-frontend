import { createClient } from "@supabase/supabase-js";

export type ComercioPublico = {
  id: string;
  nombre_negocio: string;
  whatsapp: string | null;
  direccion: string | null;
  venta_online: boolean;
  ciudad: string;
  plan: string;
};

export type Publicacion = {
  id: string;
  comercio_id: string;
  nombre: string;
  precio: number | null;
  descripcion: string | null;
  imagen_url: string | null;
  fecha_publicacion: string;
  ciudad: string;
};

export type PublicacionConComercio = Publicacion & {
  comercio: ComercioPublico | null;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

const supabasePublic = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const comercioFields =
  "id,nombre_negocio,whatsapp,direccion,venta_online,ciudad,plan";
const publicacionFields =
  "id,comercio_id,nombre,precio,descripcion,imagen_url,fecha_publicacion,ciudad";

async function agregarComercios(publicaciones: Publicacion[]) {
  const ids = [...new Set(publicaciones.map((item) => item.comercio_id))];

  if (ids.length === 0) return [];

  const { data } = await supabasePublic
    .from("comercios")
    .select(comercioFields)
    .in("id", ids);

  const comercios = new Map(
    ((data ?? []) as ComercioPublico[]).map((comercio) => [comercio.id, comercio]),
  );

  return publicaciones.map((publicacion) => ({
    ...publicacion,
    comercio: comercios.get(publicacion.comercio_id) ?? null,
  }));
}

export async function obtenerInicioPublico() {
  const [publicacionesResult, comerciosResult] = await Promise.all([
    supabasePublic
      .from("publicaciones")
      .select(publicacionFields)
      .eq("activa", true)
      .eq("eliminada", false)
      .order("fecha_publicacion", { ascending: false })
      .limit(8),
    supabasePublic.from("comercios").select(comercioFields).limit(6),
  ]);

  const publicaciones = await agregarComercios(
    (publicacionesResult.data ?? []) as Publicacion[],
  );

  return {
    publicaciones,
    comercios: (comerciosResult.data ?? []) as ComercioPublico[],
    hayError: Boolean(publicacionesResult.error || comerciosResult.error),
  };
}

function combinarPorId<T extends { id: string }>(...grupos: T[][]) {
  return [...new Map(grupos.flat().map((item) => [item.id, item])).values()];
}

export async function buscarContenido(texto: string) {
  const termino = texto.trim().slice(0, 80);

  if (!termino) return { publicaciones: [], comercios: [], hayError: false };

  const patron = `%${termino}%`;
  const publicacionBase = () =>
    supabasePublic
      .from("publicaciones")
      .select(publicacionFields)
      .eq("activa", true)
      .eq("eliminada", false);

  const [porNombre, porDescripcion, listasCategoria, listasAtributos, comerciosNombre] =
    await Promise.all([
      publicacionBase().ilike("nombre", patron).limit(30),
      publicacionBase().ilike("descripcion", patron).limit(30),
      supabasePublic
        .from("listas_buscables")
        .select("comercio_id")
        .eq("activa", true)
        .ilike("producto_categoria", patron)
        .limit(30),
      supabasePublic
        .from("listas_buscables")
        .select("comercio_id")
        .eq("activa", true)
        .ilike("atributos_texto", patron)
        .limit(30),
      supabasePublic
        .from("comercios")
        .select(comercioFields)
        .ilike("nombre_negocio", patron)
        .limit(20),
    ]);

  const publicacionesBase = combinarPorId(
    (porNombre.data ?? []) as Publicacion[],
    (porDescripcion.data ?? []) as Publicacion[],
  );
  const publicaciones = await agregarComercios(publicacionesBase);
  const idsRelacionados = new Set([
    ...publicacionesBase.map((item) => item.comercio_id),
    ...(listasCategoria.data ?? []).map((item) => item.comercio_id as string),
    ...(listasAtributos.data ?? []).map((item) => item.comercio_id as string),
  ]);

  let comerciosRelacionados: ComercioPublico[] = [];
  if (idsRelacionados.size > 0) {
    const { data } = await supabasePublic
      .from("comercios")
      .select(comercioFields)
      .in("id", [...idsRelacionados]);
    comerciosRelacionados = (data ?? []) as ComercioPublico[];
  }

  return {
    publicaciones,
    comercios: combinarPorId(
      (comerciosNombre.data ?? []) as ComercioPublico[],
      comerciosRelacionados,
    ),
    hayError: Boolean(
      porNombre.error ||
        porDescripcion.error ||
        listasCategoria.error ||
        listasAtributos.error ||
        comerciosNombre.error,
    ),
  };
}

export async function obtenerComercio(id: string) {
  const [comercioResult, publicacionesResult] = await Promise.all([
    supabasePublic.from("comercios").select(comercioFields).eq("id", id).maybeSingle(),
    supabasePublic
      .from("publicaciones")
      .select(publicacionFields)
      .eq("comercio_id", id)
      .eq("activa", true)
      .eq("eliminada", false)
      .order("fecha_publicacion", { ascending: false }),
  ]);

  return {
    comercio: comercioResult.data as ComercioPublico | null,
    publicaciones: (publicacionesResult.data ?? []) as Publicacion[],
  };
}

export async function obtenerPublicacion(id: string) {
  const { data } = await supabasePublic
    .from("publicaciones")
    .select(publicacionFields)
    .eq("id", id)
    .eq("activa", true)
    .eq("eliminada", false)
    .maybeSingle();

  if (!data) return null;

  const [publicacion] = await agregarComercios([data as Publicacion]);
  return publicacion ?? null;
}

export function whatsappUrl(numero: string | null, mensaje: string) {
  const limpio = numero?.replace(/\D/g, "");
  return limpio ? `https://wa.me/${limpio}?text=${encodeURIComponent(mensaje)}` : null;
}

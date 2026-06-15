export type PublicacionPublica = {
  id: string;
  nombre: string;
  precio: number | null;
  descripcion: string | null;
  imagen_url: string | null;
  fecha_publicacion: string;
  ciudad: string;

  comercio_id: string;
  nombre_negocio: string;
  whatsapp: string;
  direccion: string | null;
  venta_online: boolean;
  plan: "gratis" | "premium";
  categoria: string | null;
};
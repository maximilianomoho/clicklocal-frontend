/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ComercioPublico, PublicacionConComercio } from "@/lib/publicData";

function precio(valor: number | null) {
  if (valor === null) return "Consultar precio";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}

export function PublicacionCard({ publicacion }: { publicacion: PublicacionConComercio }) {
  return (
    <Link
      href={`/publicaciones/${publicacion.id}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#5DADE2]/15">
        {publicacion.imagen_url ? (
          // Las imágenes ya se guardan como URLs públicas de Supabase Storage.
          <img
            src={publicacion.imagen_url}
            alt={publicacion.nombre}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Sin imagen
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-lg font-bold text-slate-900">{precio(publicacion.precio)}</p>
        <h3 className="mt-1 font-semibold text-slate-800">{publicacion.nombre}</h3>
        <p className="mt-2 text-sm text-slate-500">
          {publicacion.comercio?.nombre_negocio ?? publicacion.ciudad}
        </p>
      </div>
    </Link>
  );
}

export function ComercioCard({ comercio }: { comercio: ComercioPublico }) {
  return (
    <Link
      href={`/comercios/${comercio.id}`}
      className="rounded-2xl border border-[#5DADE2]/30 bg-gradient-to-br from-white to-[#5DADE2]/15 p-5 transition hover:border-sky-200 hover:shadow-md"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5DADE2]/30 text-lg font-bold text-sky-800">
        {comercio.nombre_negocio.charAt(0).toUpperCase()}
      </div>
      <h3 className="mt-4 text-lg font-bold text-slate-900">{comercio.nombre_negocio}</h3>
      <p className="mt-1 text-sm text-slate-500">{comercio.ciudad}</p>
      {comercio.venta_online && (
        <p className="mt-3 text-sm font-medium text-sky-700">Venta online disponible</p>
      )}
    </Link>
  );
}

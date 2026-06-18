/* eslint-disable @next/next/no-img-element */
import { BackButton } from "@/components/public/BackButton";
import { PublicHeader } from "@/components/public/PublicHeader";
import { obtenerPublicacion, whatsappUrl } from "@/lib/publicData";
import Link from "next/link";
import { notFound } from "next/navigation";

function mostrarPrecio(valor: number | null) {
  if (valor === null) return "Consultar precio";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}

export default async function PublicacionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const publicacion = await obtenerPublicacion(id);

  if (!publicacion) notFound();

  const whatsapp = whatsappUrl(
    publicacion.comercio?.whatsapp ?? null,
    `Hola, consulto por “${publicacion.nombre}”, que vi en ClickLocal.`,
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <PublicHeader />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
        <div className="lg:col-span-2">
          <BackButton />
        </div>

        <div className="overflow-hidden rounded-3xl bg-[#5DADE2]/15">
          {publicacion.imagen_url ? (
            <img
              src={publicacion.imagen_url}
              alt={publicacion.nombre}
              className="aspect-square h-full w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-slate-400">Sin imagen</div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">{publicacion.ciudad}</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-sky-950">{publicacion.nombre}</h1>
          <p className="mt-5 text-3xl font-bold text-slate-900">{mostrarPrecio(publicacion.precio)}</p>
          {publicacion.descripcion && (
            <p className="mt-6 whitespace-pre-line leading-7 text-slate-600">{publicacion.descripcion}</p>
          )}

          {publicacion.comercio && (
            <div className="mt-8 rounded-2xl border border-sky-100 bg-white p-5">
              <p className="text-sm text-slate-500">Publicado por</p>
              <Link
                href={`/comercios/${publicacion.comercio.id}`}
                className="mt-1 inline-block text-lg font-bold text-sky-800 hover:underline"
              >
                {publicacion.comercio.nombre_negocio}
              </Link>
              <p className="mt-1 text-sm text-slate-500">{publicacion.comercio.ciudad}</p>
              <Link
                href={`/comercios/${publicacion.comercio.id}`}
                className="mt-4 inline-flex rounded-xl border border-sky-200 px-4 py-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-50"
              >
                Ver comercio
              </Link>
            </div>
          )}

          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="mt-6 rounded-xl bg-emerald-600 px-6 py-4 text-center font-semibold text-white transition hover:bg-emerald-700"
            >
              Consultar por WhatsApp
            </a>
          )}
        </div>
      </div>
    </main>
  );
}

import { BackButton } from "@/components/public/BackButton";
import { PublicacionCard } from "@/components/public/Cards";
import { PublicHeader } from "@/components/public/PublicHeader";
import { obtenerComercio, whatsappUrl } from "@/lib/publicData";
import { notFound } from "next/navigation";

export default async function ComercioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { comercio, publicaciones } = await obtenerComercio(id);

  if (!comercio) notFound();

  const whatsapp = whatsappUrl(
    comercio.whatsapp,
    `Hola, encontré ${comercio.nombre_negocio} en ClickLocal.`,
  );
  const publicacionesConComercio = publicaciones.map((publicacion) => ({
    ...publicacion,
    comercio,
  }));

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <PublicHeader />
      <section className="border-b border-[#5DADE2]/30 bg-[#5DADE2]/15">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-6">
            <BackButton />
          </div>
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">Comercio local</p>
          <div className="mt-3 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-sky-950">{comercio.nombre_negocio}</h1>
              <p className="mt-3 text-slate-600">
                {comercio.direccion ? `${comercio.direccion}, ` : ""}{comercio.ciudad}
              </p>
              {comercio.venta_online && (
                <p className="mt-2 font-medium text-sky-700">También ofrece venta online</p>
              )}
            </div>
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
              >
                Contactar por WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold">Publicaciones de este comercio</h2>
        {publicacionesConComercio.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {publicacionesConComercio.map((publicacion) => (
              <PublicacionCard key={publicacion.id} publicacion={publicacion} />
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-500">
            Este comercio todavía no tiene publicaciones activas.
          </p>
        )}
      </section>
    </main>
  );
}

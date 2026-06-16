import { ComercioCard, PublicacionCard } from "@/components/public/Cards";
import { BackButton } from "@/components/public/BackButton";
import { PublicHeader } from "@/components/public/PublicHeader";
import { SearchForm } from "@/components/public/SearchForm";
import { buscarContenido } from "@/lib/publicData";

export default async function BuscarPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const consulta = Array.isArray(params.q) ? params.q[0] : params.q ?? "";
  const { publicaciones, comercios, hayError } = await buscarContenido(consulta);
  const sinResultados = consulta && publicaciones.length === 0 && comercios.length === 0;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <PublicHeader />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <BackButton />
        </div>
        <h1 className="text-3xl font-bold">Buscar en ClickLocal</h1>
        <div className="mt-6">
          <SearchForm defaultValue={consulta} compact />
        </div>

        {consulta ? (
          <p className="mt-8 text-slate-600">
            Resultados para <strong className="text-slate-900">“{consulta}”</strong>
          </p>
        ) : (
          <p className="mt-8 text-slate-600">Escribí un producto, categoría o comercio.</p>
        )}

        {hayError && (
          <p className="mt-5 rounded-xl border border-sky-100 bg-white p-4 text-sm text-slate-600">
            Parte de la búsqueda no está disponible. Revisá las políticas RLS de las tablas públicas.
          </p>
        )}

        {sinResultados && (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center">
            <h2 className="text-xl font-bold">No encontramos coincidencias</h2>
            <p className="mt-2 text-slate-500">Probá con una palabra más general.</p>
          </div>
        )}

        {publicaciones.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-bold">Publicaciones</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {publicaciones.map((publicacion) => (
                <PublicacionCard key={publicacion.id} publicacion={publicacion} />
              ))}
            </div>
          </section>
        )}

        {comercios.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold">Comercios relacionados</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {comercios.map((comercio) => (
                <ComercioCard key={comercio.id} comercio={comercio} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

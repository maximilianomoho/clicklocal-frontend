import { ComercioCard, PublicacionCard } from "@/components/public/Cards";
import { PublicHeader } from "@/components/public/PublicHeader";
import { SearchForm } from "@/components/public/SearchForm";
import { obtenerInicioPublico } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { publicaciones, comercios, hayError } = await obtenerInicioPublico();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <PublicHeader />
      <section className="bg-gradient-to-b from-[#5DADE2]/30 to-slate-50 px-4 py-16 sm:py-24">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <span className="rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-sky-800">
            Comprá cerca, encontrá fácil
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-sky-950 sm:text-6xl">
            Lo que necesitás, en comercios de tu ciudad
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Buscá productos, compará opciones y contactá directamente al comercio.
          </p>
          <div className="mt-8 flex w-full justify-center">
            <SearchForm />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
        {hayError && (
          <p className="rounded-xl border border-sky-100 bg-white p-4 text-sm text-slate-600">
            Algunos contenidos no pudieron cargarse. Revisá las políticas públicas de Supabase.
          </p>
        )}

        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">Novedades</p>
              <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Publicaciones recientes</h2>
            </div>
          </div>
          {publicaciones.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {publicaciones.map((publicacion) => (
                <PublicacionCard key={publicacion.id} publicacion={publicacion} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-white p-8 text-center text-slate-500">
              Todavía no hay publicaciones públicas disponibles.
            </p>
          )}
        </section>

        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">Cerca tuyo</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Comercios disponibles</h2>
          {comercios.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {comercios.map((comercio) => (
                <ComercioCard key={comercio.id} comercio={comercio} />
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-500">
              Todavía no hay comercios públicos disponibles.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

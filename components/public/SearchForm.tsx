type SearchFormProps = {
  defaultValue?: string;
  compact?: boolean;
};

export function SearchForm({ defaultValue = "", compact = false }: SearchFormProps) {
  return (
    <form
      action="/buscar"
      className={`flex w-full gap-2 rounded-2xl bg-white p-2 shadow-lg shadow-sky-950/10 ${
        compact ? "max-w-3xl border border-sky-100" : "max-w-2xl"
      }`}
    >
      <label htmlFor={compact ? "q-results" : "q-home"} className="sr-only">
        Buscar productos o comercios
      </label>
      <input
        id={compact ? "q-results" : "q-home"}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="¿Qué estás buscando?"
        className="min-w-0 flex-1 rounded-xl px-4 py-3 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-sky-200"
      />
      <button
        type="submit"
        className="rounded-xl bg-sky-700 px-5 py-3 font-semibold text-white transition hover:bg-sky-800"
      >
        Buscar
      </button>
    </form>
  );
}

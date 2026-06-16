import Link from "next/link";

export function PublicHeader() {
  return (
    <header className="border-b border-sky-100 bg-white/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="text-xl font-bold tracking-tight text-sky-900">
          ClickLocal
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/" className="text-sm font-semibold text-sky-800 transition hover:text-sky-950">
            Inicio
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-sky-200 px-4 py-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-50"
          >
            Soy comercio
          </Link>
        </nav>
      </div>
    </header>
  );
}

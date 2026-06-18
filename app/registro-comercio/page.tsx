"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export default function RegistroComercioPage() {
  const router = useRouter();

  const [nombreNegocio, setNombreNegocio] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [direccion, setDireccion] = useState("");
  const [ventaOnline, setVentaOnline] = useState(false);
  const [ciudad, setCiudad] = useState("Paraná");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [password, setPassword] = useState("");
  const [repetirPassword, setRepetirPassword] = useState("");

  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  async function registrar() {
    setMensaje("");

    if (!nombreNegocio.trim()) {
      setMensaje("El nombre del negocio es obligatorio");
      return;
    }

    if (!email.trim()) {
      setMensaje("El email es obligatorio");
      return;
    }

    if (!whatsapp.trim()) {
      setMensaje("El WhatsApp es obligatorio");
      return;
    }

    if (password.length < 6) {
      setMensaje("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (password !== repetirPassword) {
      setMensaje("Las contraseñas no coinciden");
      return;
    }

    setCargando(true);

    try {
      const res = await fetch("/api/registro-comercio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre_negocio: nombreNegocio.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          direccion: direccion.trim(),
          venta_online: ventaOnline,
          ciudad: ciudad.trim() || "Paraná",
          categoria: categoria.trim(),
          descripcion: descripcion.trim(),
          password,
          repetir_password: repetirPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo registrar el comercio");
      }

      const { error: loginError } = await supabaseBrowser.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (loginError) {
        setMensaje("Comercio creado. Ahora iniciá sesión.");
        router.push("/login");
        return;
      }

      router.push("/mi-comercio/publicaciones");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-2xl">
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-semibold text-sky-700">ClickLocal</p>

          <h1 className="mt-2 text-3xl font-bold">
            Quiero publicar mi comercio
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Creá tu usuario y entrá al panel para cargar publicaciones y listas buscables.
          </p>

          {mensaje && (
            <div className="mt-5 rounded-2xl bg-slate-100 p-4 text-sm font-medium text-slate-700">
              {mensaje}
            </div>
          )}

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Nombre del negocio *
              </label>
              <input
                value={nombreNegocio}
                onChange={(e) => setNombreNegocio(e.target.value)}
                placeholder="Ej: Burger Río"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tunegocio@email.com"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                WhatsApp *
              </label>
              <input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ej: 3430000000"
                inputMode="tel"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Dirección
              </label>
              <input
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Ej: Av. Ramírez 1234"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={ventaOnline}
                onChange={(e) => setVentaOnline(e.target.checked)}
              />
              Vendo online / coordino por WhatsApp
            </label>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Ciudad
              </label>
              <input
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Rubro o categoría
              </label>
              <input
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="Ej: Gastronomía, indumentaria, bazar"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Descripción breve
              </label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={3}
                placeholder="Ej: Hamburguesas artesanales, papas y combos."
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Contraseña *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Repetir contraseña *
              </label>
              <input
                type="password"
                value={repetirPassword}
                onChange={(e) => setRepetirPassword(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />
            </div>

            <button
              onClick={registrar}
              disabled={cargando}
              className="w-full rounded-2xl bg-slate-900 px-5 py-4 font-bold text-white disabled:opacity-50"
            >
              {cargando ? "Creando comercio..." : "Crear usuario"}
            </button>

            <button
              onClick={() => router.push("/login")}
              className="w-full rounded-2xl bg-slate-100 px-5 py-4 font-bold text-slate-800"
            >
              Ya tengo usuario
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

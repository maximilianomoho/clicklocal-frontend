"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("burgerrio@test.com");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  async function ingresar() {
    setMensaje("");

    if (!email.trim() || !password.trim()) {
      setMensaje("Ingresá email y contraseña.");
      return;
    }

    setCargando(true);

    const { error } = await supabaseBrowser.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setCargando(false);

    if (error) {
      setMensaje(error.message);
      return;
    }

    router.push("/mi-comercio/publicaciones");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 text-slate-900">
      <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <p className="text-sm font-semibold text-sky-700">ClickLocal</p>

        <h1 className="mt-2 text-3xl font-bold">Ingresar a mi comercio</h1>

        <p className="mt-2 text-sm text-slate-500">
          Entrá para cargar, editar, pausar o borrar tus publicaciones.
        </p>

        <div className="mt-6">
          <label className="mb-2 block text-sm font-semibold">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
          />

          <label className="mb-2 block text-sm font-semibold">Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
          />

          {mensaje && (
            <div className="mb-4 rounded-2xl bg-slate-100 p-3 text-sm text-slate-700">
              {mensaje}
            </div>
          )}

          <button
            onClick={ingresar}
            disabled={cargando}
            className="w-full rounded-2xl bg-slate-900 px-5 py-4 font-bold text-white disabled:opacity-50"
          >
            {cargando ? "Ingresando..." : "Ingresar"}
          </button>
        </div>
      </section>
    </main>
  );
}
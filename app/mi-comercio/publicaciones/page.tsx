"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type Comercio = {
  id: string;
  nombre_negocio: string;
  email: string | null;
  whatsapp: string;
  direccion: string | null;
  venta_online: boolean;
  ciudad: string;
  plan: string;
};

type Publicacion = {
  id: string;
  nombre: string;
  precio: number | null;
  descripcion: string | null;
  imagen_url: string | null;
  activa: boolean;
  eliminada: boolean;
  fecha_publicacion: string;
};

type ListaBuscable = {
  id: string;
  producto_categoria: string;
  atributos_texto: string;
  activa: boolean;
  ciudad: string;
};

async function achicarImagen(file: File, maxSize = 1200, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file);

  let width = bitmap.width;
  let height = bitmap.height;

  const mayor = Math.max(width, height);

  if (mayor > maxSize) {
    const escala = maxSize / mayor;
    width = Math.round(width * escala);
    height = Math.round(height * escala);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("No se pudo procesar la imagen");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("No se pudo comprimir la imagen"));
        else resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

export default function MisPublicacionesPage() {
  const router = useRouter();

  const [comercio, setComercio] = useState<Comercio | null>(null);
  const [mensaje, setMensaje] = useState("Verificando sesión...");
  const [cargando, setCargando] = useState(false);
  const [seccion, setSeccion] = useState<"publicaciones" | "listas">("publicaciones");

  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
  const [listas, setListas] = useState<ListaBuscable[]>([]);

  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [activa, setActiva] = useState(true);
  const [imagen, setImagen] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [editandoId, setEditandoId] = useState("");
  const [editNombre, setEditNombre] = useState("");
  const [editPrecio, setEditPrecio] = useState("");
  const [editDescripcion, setEditDescripcion] = useState("");
  const [editActiva, setEditActiva] = useState(true);

  const [nuevaCategoria, setNuevaCategoria] = useState("");
  const [nuevosAtributos, setNuevosAtributos] = useState("");
  const [nuevaListaActiva, setNuevaListaActiva] = useState(true);

  const [editListaId, setEditListaId] = useState("");
  const [editCategoria, setEditCategoria] = useState("");
  const [editAtributos, setEditAtributos] = useState("");
  const [editListaActiva, setEditListaActiva] = useState(true);

  async function obtenerToken() {
    const { data: sessionData } = await supabaseBrowser.auth.getSession();
    const token = sessionData.session?.access_token;

    if (!token) {
      router.push("/login");
      return null;
    }

    return token;
  }

  async function fetchConToken(url: string, options: RequestInit = {}) {
    const token = await obtenerToken();

    if (!token) {
      throw new Error("No hay sesión activa");
    }

    return fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async function cargarComercio() {
    try {
      const res = await fetchConToken("/api/mi-comercio");
      const data = await res.json();

      if (!res.ok) {
        setMensaje(data.error || "No se pudo cargar el comercio");
        return;
      }

      setComercio(data);
      setMensaje("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    }
  }

  async function cargarPublicaciones() {
    try {
      const res = await fetchConToken("/api/mis-publicaciones");
      const data = await res.json();

      if (!res.ok) {
        setMensaje(data.error || "No se pudieron cargar las publicaciones");
        return;
      }

      setPublicaciones(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    }
  }

  async function cargarListas() {
    try {
      const res = await fetchConToken("/api/listas-buscables");
      const data = await res.json();

      if (!res.ok) {
        setMensaje(data.error || "No se pudieron cargar las listas buscables");
        return;
      }

      setListas(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    }
  }

  useEffect(() => {
    async function iniciar() {
      await cargarComercio();
      await cargarPublicaciones();
      await cargarListas();
    }

    iniciar();
  }, []);

  async function salir() {
    await supabaseBrowser.auth.signOut();
    router.push("/login");
  }

  function seleccionarImagen(file: File | null) {
    setImagen(file);

    if (!file) {
      setPreview("");
      return;
    }

    setPreview(URL.createObjectURL(file));
  }

  function limpiarFormularioPublicacion() {
    setNombre("");
    setPrecio("");
    setDescripcion("");
    setActiva(true);
    setImagen(null);
    setPreview("");
  }

  async function guardarNuevaPublicacion() {
    setMensaje("");

    if (!nombre.trim()) {
      setMensaje("El nombre de la publicación es obligatorio");
      return;
    }

    if (!imagen) {
      setMensaje("Tenés que subir una foto");
      return;
    }

    setCargando(true);

    try {
      const imagenComprimida = await achicarImagen(imagen);

      const formData = new FormData();
      formData.append("nombre", nombre.trim());
      formData.append("precio", precio.trim());
      formData.append("descripcion", descripcion.trim());
      formData.append("activa", String(activa));
      formData.append("imagen", imagenComprimida, "publicacion.jpg");

      const res = await fetchConToken("/api/mis-publicaciones", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo cargar la publicación");
      }

      setMensaje("Publicación cargada correctamente");
      limpiarFormularioPublicacion();
      await cargarPublicaciones();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    } finally {
      setCargando(false);
    }
  }

  function iniciarEdicion(pub: Publicacion) {
    setEditandoId(pub.id);
    setEditNombre(pub.nombre);
    setEditPrecio(pub.precio === null ? "" : String(pub.precio));
    setEditDescripcion(pub.descripcion || "");
    setEditActiva(pub.activa);
    setMensaje("");
  }

  async function guardarEdicionPublicacion() {
    if (!editandoId) return;

    if (!editNombre.trim()) {
      setMensaje("El nombre no puede quedar vacío");
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetchConToken(`/api/mis-publicaciones/${editandoId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: editNombre.trim(),
          precio: editPrecio.trim(),
          descripcion: editDescripcion.trim(),
          activa: editActiva,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo actualizar la publicación");
      }

      setMensaje("Publicación actualizada correctamente");
      setEditandoId("");
      await cargarPublicaciones();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    } finally {
      setCargando(false);
    }
  }

  async function borrarPublicacion(id: string) {
    const confirmar = window.confirm("¿Seguro que querés borrar esta publicación?");

    if (!confirmar) return;

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetchConToken(`/api/mis-publicaciones/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo borrar la publicación");
      }

      setMensaje("Publicación borrada correctamente");
      setEditandoId("");
      await cargarPublicaciones();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    } finally {
      setCargando(false);
    }
  }

  async function guardarNuevaLista() {
    setMensaje("");

    if (!nuevaCategoria.trim()) {
      setMensaje("El producto o categoría es obligatorio");
      return;
    }

    if (!nuevosAtributos.trim()) {
      setMensaje("Los atributos son obligatorios");
      return;
    }

    setCargando(true);

    try {
      const res = await fetchConToken("/api/listas-buscables", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          producto_categoria: nuevaCategoria.trim(),
          atributos_texto: nuevosAtributos.trim(),
          activa: nuevaListaActiva,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo guardar la lista");
      }

      setMensaje("Lista buscable cargada correctamente");
      setNuevaCategoria("");
      setNuevosAtributos("");
      setNuevaListaActiva(true);
      await cargarListas();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    } finally {
      setCargando(false);
    }
  }

  function iniciarEdicionLista(lista: ListaBuscable) {
    setEditListaId(lista.id);
    setEditCategoria(lista.producto_categoria);
    setEditAtributos(lista.atributos_texto);
    setEditListaActiva(lista.activa);
    setMensaje("");
  }

  async function guardarEdicionLista() {
    if (!editListaId) return;

    if (!editCategoria.trim()) {
      setMensaje("El producto o categoría no puede quedar vacío");
      return;
    }

    if (!editAtributos.trim()) {
      setMensaje("Los atributos no pueden quedar vacíos");
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetchConToken(`/api/listas-buscables/${editListaId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          producto_categoria: editCategoria.trim(),
          atributos_texto: editAtributos.trim(),
          activa: editListaActiva,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo actualizar la lista");
      }

      setMensaje("Lista buscable actualizada correctamente");
      setEditListaId("");
      await cargarListas();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    } finally {
      setCargando(false);
    }
  }

  async function borrarLista(id: string) {
    const confirmar = window.confirm("¿Seguro que querés borrar esta lista buscable?");

    if (!confirmar) return;

    setCargando(true);
    setMensaje("");

    try {
      const res = await fetchConToken(`/api/listas-buscables/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se pudo borrar la lista");
      }

      setMensaje("Lista buscable borrada correctamente");
      setEditListaId("");
      await cargarListas();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error inesperado";
      setMensaje(message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <header className="mb-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-sky-700">ClickLocal</p>

              {comercio ? (
                <>
                  <h1 className="mt-2 text-3xl font-bold">
                    Hola, {comercio.nombre_negocio}
                  </h1>
                  <p className="mt-2 text-sm text-slate-500">
                    Cargá publicaciones, editá precios, pausá productos y administrá tus listas buscables.
                  </p>
                </>
              ) : (
                <h1 className="mt-2 text-3xl font-bold">Mi comercio</h1>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/"
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-center text-sm font-bold text-slate-800 transition hover:bg-slate-50"
              >
                Ir a la plataforma
              </Link>

              <button
                onClick={salir}
                className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white"
              >
                Salir
              </button>
            </div>
          </div>

          {comercio && (
            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm">
              <p><strong>Ciudad:</strong> {comercio.ciudad}</p>
              <p><strong>WhatsApp:</strong> {comercio.whatsapp}</p>
              <p><strong>Plan:</strong> {comercio.plan}</p>
            </div>
          )}
        </header>

        {mensaje && (
          <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700 shadow-sm">
            {mensaje}
          </div>
        )}

        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200">
          <button
            onClick={() => setSeccion("publicaciones")}
            className={`rounded-xl px-4 py-3 font-bold ${
              seccion === "publicaciones"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Publicaciones
          </button>

          <button
            onClick={() => setSeccion("listas")}
            className={`rounded-xl px-4 py-3 font-bold ${
              seccion === "listas"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Listas buscables
          </button>
        </div>

        {seccion === "publicaciones" && (
          <>
            <section className="mb-5 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-4 text-xl font-bold">Nueva publicación</h2>

              <label className="mb-2 block text-sm font-semibold">Foto</label>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => seleccionarImagen(e.target.files?.[0] || null)}
                className="mb-4 w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm"
              />

              {preview && (
                <img
                  src={preview}
                  alt="Vista previa"
                  className="mb-4 max-h-80 w-full rounded-2xl object-cover"
                />
              )}

              <label className="mb-2 block text-sm font-semibold">
                Nombre de la publicación *
              </label>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Hamburguesa doble cheddar"
                className="mb-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />

              <label className="mb-2 block text-sm font-semibold">
                Precio opcional
              </label>
              <input
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                placeholder="Ej: 6500"
                inputMode="decimal"
                className="mb-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />

              <label className="mb-2 block text-sm font-semibold">
                Descripción opcional
              </label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Descripción breve de la publicación."
                rows={4}
                className="mb-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />

              <label className="mb-4 flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={activa}
                  onChange={(e) => setActiva(e.target.checked)}
                />
                Publicación activa
              </label>

              <button
                onClick={guardarNuevaPublicacion}
                disabled={cargando}
                className="w-full rounded-2xl bg-slate-900 px-5 py-4 font-bold text-white disabled:opacity-50"
              >
                {cargando ? "Guardando..." : "Cargar publicación"}
              </button>
            </section>

            <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-4 text-xl font-bold">Mis publicaciones</h2>

              {publicaciones.length === 0 && (
                <p className="text-sm text-slate-500">
                  Todavía no tenés publicaciones cargadas.
                </p>
              )}

              <div className="space-y-4">
                {publicaciones.map((pub) => (
                  <div
                    key={pub.id}
                    className="rounded-2xl border border-slate-200 p-3"
                  >
                    <div className="flex gap-3">
                      {pub.imagen_url && (
                        <img
                          src={pub.imagen_url}
                          alt={pub.nombre}
                          className="h-20 w-20 rounded-xl object-cover"
                        />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{pub.nombre}</p>
                        <p className="text-sm text-slate-500">
                          {pub.precio === null ? "Sin precio" : `$${pub.precio}`}
                        </p>
                        <p className="text-xs font-medium text-slate-500">
                          {pub.activa ? "Activa" : "Pausada"}
                        </p>
                      </div>
                    </div>

                    {editandoId === pub.id ? (
                      <div className="mt-4">
                        <label className="mb-2 block text-sm font-semibold">
                          Nombre
                        </label>
                        <input
                          value={editNombre}
                          onChange={(e) => setEditNombre(e.target.value)}
                          className="mb-3 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
                        />

                        <label className="mb-2 block text-sm font-semibold">
                          Precio
                        </label>
                        <input
                          value={editPrecio}
                          onChange={(e) => setEditPrecio(e.target.value)}
                          inputMode="decimal"
                          className="mb-3 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
                        />

                        <label className="mb-2 block text-sm font-semibold">
                          Descripción
                        </label>
                        <textarea
                          value={editDescripcion}
                          onChange={(e) => setEditDescripcion(e.target.value)}
                          rows={4}
                          className="mb-3 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
                        />

                        <label className="mb-4 flex items-center gap-2 text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={editActiva}
                            onChange={(e) => setEditActiva(e.target.checked)}
                          />
                          Publicación activa
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={guardarEdicionPublicacion}
                            disabled={cargando}
                            className="rounded-2xl bg-sky-600 px-4 py-3 font-bold text-white disabled:opacity-50"
                          >
                            Guardar
                          </button>

                          <button
                            onClick={() => setEditandoId("")}
                            className="rounded-2xl bg-slate-200 px-4 py-3 font-bold text-slate-800"
                          >
                            Cancelar
                          </button>

                          <button
                            onClick={() => borrarPublicacion(pub.id)}
                            disabled={cargando}
                            className="col-span-2 rounded-2xl bg-red-600 px-4 py-3 font-bold text-white disabled:opacity-50"
                          >
                            Borrar publicación
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => iniciarEdicion(pub)}
                        className="mt-3 w-full rounded-2xl bg-slate-100 px-4 py-3 font-bold text-slate-800"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {seccion === "listas" && (
          <>
            <section className="mb-5 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-4 text-xl font-bold">Nueva lista buscable</h2>

              <label className="mb-2 block text-sm font-semibold">
                Producto o categoría *
              </label>
              <input
                value={nuevaCategoria}
                onChange={(e) => setNuevaCategoria(e.target.value)}
                placeholder="Ej: Mate"
                className="mb-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />

              <label className="mb-2 block text-sm font-semibold">
                Atributos *
              </label>
              <textarea
                value={nuevosAtributos}
                onChange={(e) => setNuevosAtributos(e.target.value)}
                placeholder={`Ej:
Imperial; virola acero; virola aluminio; marrón; negro; suela
Camionero; cuero; madera; negro
Acero térmico; rojo; verde; blanco; Stanley`}
                rows={6}
                className="mb-4 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
              />

              <label className="mb-4 flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={nuevaListaActiva}
                  onChange={(e) => setNuevaListaActiva(e.target.checked)}
                />
                Lista activa
              </label>

              <button
                onClick={guardarNuevaLista}
                disabled={cargando}
                className="w-full rounded-2xl bg-slate-900 px-5 py-4 font-bold text-white disabled:opacity-50"
              >
                {cargando ? "Guardando..." : "Guardar lista buscable"}
              </button>
            </section>

            <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-4 text-xl font-bold">Mis listas buscables</h2>

              {listas.length === 0 && (
                <p className="text-sm text-slate-500">
                  Todavía no tenés listas buscables.
                </p>
              )}

              <div className="space-y-4">
                {listas.map((lista) => (
                  <div
                    key={lista.id}
                    className="rounded-2xl border border-slate-200 p-3"
                  >
                    <p className="font-semibold">{lista.producto_categoria}</p>

                    <p className="mt-2 whitespace-pre-line text-sm text-slate-600">
                      {lista.atributos_texto}
                    </p>

                    <p className="mt-2 text-xs font-medium text-slate-500">
                      {lista.activa ? "Activa" : "Pausada"}
                    </p>

                    {editListaId === lista.id ? (
                      <div className="mt-4">
                        <label className="mb-2 block text-sm font-semibold">
                          Producto o categoría
                        </label>
                        <input
                          value={editCategoria}
                          onChange={(e) => setEditCategoria(e.target.value)}
                          className="mb-3 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
                        />

                        <label className="mb-2 block text-sm font-semibold">
                          Atributos
                        </label>
                        <textarea
                          value={editAtributos}
                          onChange={(e) => setEditAtributos(e.target.value)}
                          rows={6}
                          className="mb-3 w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none"
                        />

                        <label className="mb-4 flex items-center gap-2 text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={editListaActiva}
                            onChange={(e) => setEditListaActiva(e.target.checked)}
                          />
                          Lista activa
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={guardarEdicionLista}
                            disabled={cargando}
                            className="rounded-2xl bg-sky-600 px-4 py-3 font-bold text-white disabled:opacity-50"
                          >
                            Guardar
                          </button>

                          <button
                            onClick={() => setEditListaId("")}
                            className="rounded-2xl bg-slate-200 px-4 py-3 font-bold text-slate-800"
                          >
                            Cancelar
                          </button>

                          <button
                            onClick={() => borrarLista(lista.id)}
                            disabled={cargando}
                            className="col-span-2 rounded-2xl bg-red-600 px-4 py-3 font-bold text-white disabled:opacity-50"
                          >
                            Borrar lista
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => iniciarEdicionLista(lista)}
                        className="mt-3 w-full rounded-2xl bg-slate-100 px-4 py-3 font-bold text-slate-800"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}     

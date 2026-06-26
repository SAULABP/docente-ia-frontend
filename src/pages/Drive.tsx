import { useState, useEffect } from "react";
import {
  getDriveEstado, getDriveUrlConexion, getDriveArchivos,
  type DriveEstado, type DriveArchivo,
} from "../api/client";
import {
  getDriveCarpetas, seleccionarDriveCarpeta,
  type DriveCarpeta,
} from "../api/client";

const iconoTipo: Record<string, string> = {
  pdf: "📕",
  image: "🖼️",
  document: "📘",
};

function iconoPara(tipo: string): string {
  if (tipo.includes("pdf")) return iconoTipo.pdf;
  if (tipo.includes("image")) return iconoTipo.image;
  if (tipo.includes("document")) return iconoTipo.document;
  return "📄";
}

export default function Drive() {
  const [estado, setEstado] = useState<DriveEstado | null>(null);
  const [archivos, setArchivos] = useState<DriveArchivo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [cargandoArchivos, setCargandoArchivos] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mostrarCarpetas, setMostrarCarpetas] = useState(false);
  const [carpetas, setCarpetas] = useState<DriveCarpeta[]>([]);
  const [cargandoCarpetas, setCargandoCarpetas] = useState(false);
  // Carga el estado al entrar
  useEffect(() => {
    getDriveEstado()
      .then((e) => setEstado(e))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  // Si volvimos de Google (?conectado=true), recargamos el estado
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("conectado") === "true") {
      getDriveEstado().then((e) => setEstado(e)).catch(() => {});
      // Limpia el query param de la URL
      window.history.replaceState({}, "", "/drive");
    }
  }, []);

  async function conectar() {
    try {
      const url = await getDriveUrlConexion();
      window.location.href = url; // redirige a Google
    } catch (e) {
      alert("No se pudo iniciar la conexión: " + (e as Error).message);
    }
  }

  async function abrirSelectorCarpetas() {
    setMostrarCarpetas(true);
    setCargandoCarpetas(true);
    try {
      const lista = await getDriveCarpetas();
      setCarpetas(lista);
    } catch (e) {
      alert("No se pudieron cargar las carpetas: " + (e as Error).message);
      setMostrarCarpetas(false);
    } finally {
      setCargandoCarpetas(false);
    }
  }

  async function elegirCarpeta(c: DriveCarpeta) {
    try {
      await seleccionarDriveCarpeta(c.id, c.nombre);
      setEstado((prev) => prev ? { ...prev, carpetaNombre: c.nombre, carpetaId: c.id } : prev);
      setMostrarCarpetas(false);
      setArchivos([]); // limpia la lista para que se re-sincronice de la nueva carpeta
    } catch (e) {
      alert("No se pudo seleccionar la carpeta: " + (e as Error).message);
    }
  }

  async function listarArchivos() {
    setCargandoArchivos(true);
    setError(null);
    try {
      const data = await getDriveArchivos();
      setArchivos(data.archivos);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargandoArchivos(false);
    }
  }

  if (cargando) {
    return <div className="text-center text-gray-400 py-20">Cargando Drive…</div>;
  }

  const conectado = estado?.conectado ?? false;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Google Drive</h1>
      <p className="text-gray-500 mb-6">
        Conecta tu Drive para acceder a los trabajos de tus alumnos
      </p>

      {/* Tarjeta de estado */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className={`w-3 h-3 rounded-full ${conectado ? "bg-green-500" : "bg-red-500"}`} />
            <span className="font-semibold text-gray-800">
              {conectado ? "🟢 Conectado" : "🔴 No conectado"}
            </span>
          </div>

          <div className="flex gap-2 flex-wrap">
            {!conectado ? (
              <button
                onClick={conectar}
                className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                Conectar Google Drive
              </button>
            ) : (
              <>
                <button
                  onClick={listarArchivos}
                  disabled={cargandoArchivos}
                  className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors disabled:opacity-60"
                >
                  {cargandoArchivos ? "Sincronizando…" : "Sincronizar archivos"}
                </button>
                <button
                  onClick={abrirSelectorCarpetas}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cambiar carpeta
                </button>
                <button
                  onClick={conectar}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Reconectar
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {conectado && estado?.carpetaNombre && (
        <div className="mb-4 text-sm text-gray-600 bg-brand-50 border border-brand-100 rounded-lg px-4 py-2">
          📁 Carpeta actual: <strong>{estado.carpetaNombre}</strong>
        </div>
      )}

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {!conectado && (
        <div className="bg-brand-50 border border-brand-100 rounded-xl p-6 text-center">
          <p className="text-3xl mb-2">📁</p>
          <p className="text-gray-700 font-medium">Conecta tu cuenta de Google Drive</p>
          <p className="text-gray-500 text-sm mt-1">
            La plataforma podrá leer los trabajos entregados por tus alumnos.
          </p>
        </div>
      )}

      {/* Lista de archivos */}
      {conectado && archivos.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Archivos encontrados</h2>
            <span className="text-sm text-gray-500">{archivos.length} archivos</span>
          </div>
          <ul className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {archivos.map((a) => (
              <li key={a.id} className="px-5 py-3 flex items-center gap-3 hover:bg-gray-50">
                <span className="text-xl">{iconoPara(a.tipo)}</span>
                <span className="text-sm text-gray-700 truncate flex-1">{a.nombre}</span>
                <span className="text-xs text-gray-400">{a.tipo.split("/").pop()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {conectado && archivos.length === 0 && !cargandoArchivos && (
        <div className="text-center text-gray-400 py-8 text-sm">
          Haz clic en "Sincronizar archivos" para ver los archivos de tu Drive.
        </div>
      )}
      {/* Modal selector de carpetas */}
      {mostrarCarpetas && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-800">Elige la carpeta de trabajos</h2>
              <button
                onClick={() => setMostrarCarpetas(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {cargandoCarpetas ? (
              <p className="text-center text-gray-400 py-8 text-sm">Cargando carpetas…</p>
            ) : (
              <ul className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
                {carpetas.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => elegirCarpeta(c)}
                      className="w-full text-left px-3 py-3 flex items-center gap-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <span className="text-xl">📁</span>
                      <span className="text-sm text-gray-700">{c.nombre}</span>
                    </button>
                  </li>
                ))}
                {carpetas.length === 0 && (
                  <li className="text-center text-gray-400 py-8 text-sm">
                    No se encontraron carpetas en tu Drive.
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
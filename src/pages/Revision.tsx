import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getEvaluacion, guardarEvaluacion, type EvaluacionAPI,
} from "../api/client";
import { TipoBadge } from "../components/Badges";
import type { Trabajo } from "../types";
import { subirImagenTrabajo } from "../api/client";
import { prepararTrabajoDrive } from "../api/client";

function notaColor(nota: number): string {
  if (nota >= 17) return "text-green-600";
  if (nota >= 14) return "text-brand-600";
  if (nota >= 11) return "text-amber-600";
  return "text-red-600";
}

export default function Revision() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ev, setEv] = useState<EvaluacionAPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preparando, setPreparando] = useState(false);

  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aprobada, setAprobada] = useState(false);
  const [backup, setBackup] = useState<EvaluacionAPI | null>(null);
  const [subiendoImg, setSubiendoImg] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getEvaluacion(id)
      .then((data) => { setEv(data); setError(null); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="text-center text-gray-400 py-20">Cargando evaluación…</div>;
  }
  if (error || !ev) {
    return (
      <div className="text-center text-red-500 py-20">
        Error: {error ?? "sin datos"}.{" "}
        <button onClick={() => navigate("/trabajos")} className="text-brand-600 underline">
          Volver
        </button>
      </div>
    );
  }

  const nota = ev.notaSugerida ?? 14;

  function iniciarEdicion() {
    setBackup(JSON.parse(JSON.stringify(ev)));
    setEditando(true);
    setAprobada(false);
  }

  async function evaluarDesdeDrive() {
    if (!id) return;
    setPreparando(true);
    try {
      await prepararTrabajoDrive(id);       // descarga la imagen de Drive al trabajo
      const data = await getEvaluacion(id); // genera la evaluación con Gemini visión
      setEv(data);
    } catch (e) {
      alert("No se pudo evaluar desde Drive: " + (e as Error).message);
    } finally {
      setPreparando(false);
    }
  }

  function cancelarEdicion() {
    if (backup) setEv(backup);
    setEditando(false);
  }

  async function guardar() {
    if (!ev || !id) return;
    setGuardando(true);
    try {
      const actualizada = await guardarEvaluacion(id, ev);
      setEv(actualizada);
      setEditando(false);
    } catch (e) {
      alert("No se pudo guardar: " + (e as Error).message);
    } finally {
      setGuardando(false);
    }
  }

  function setNota(valor: number) {
    setEv((prev) => prev ? { ...prev, notaSugerida: valor } : prev);
  }
  function setCriterioNota(i: number, valor: number) {
    setEv((prev) => {
      if (!prev) return prev;
      const criterios = [...prev.criterios];
      criterios[i] = { ...criterios[i], nota: valor };
      return { ...prev, criterios };
    });
  }
  function setRetro(texto: string) {
    setEv((prev) => prev ? { ...prev, retroalimentacion: texto } : prev);
  }


  async function onSubirImagen(file: File) {
    if (!id) return;
    setSubiendoImg(true);
    try {
      await subirImagenTrabajo(id, file);
      // Recargar la evaluación (ahora se regenera leyendo la imagen con Gemini)
      const data = await getEvaluacion(id);
      setEv(data);
    } catch (e) {
      alert("No se pudo subir la imagen: " + (e as Error).message);
    } finally {
      setSubiendoImg(false);
    }
  }

  return (
    <div>
      <button
        onClick={() => navigate("/trabajos")}
        className="text-sm text-gray-500 hover:text-gray-700 mb-3"
      >
        ← Volver a Trabajos
      </button>

      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{ev.alumno}</h1>
          <p className="text-gray-500">
            {ev.documento} · {ev.cursoNombre} ·{" "}
            <TipoBadge tipo={ev.tipoArchivo as Trabajo["tipoArchivo"]} />
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">
            {editando ? "Nota (editable)" : "Nota sugerida por IA"}
          </p>
          {editando ? (
            <input
              type="number" min={0} max={20} step={0.1}
              value={nota}
              onChange={(e) => setNota(Number(e.target.value))}
              className={`w-24 text-right text-4xl font-bold ${notaColor(nota)} border-b-2 border-brand-400 focus:outline-none bg-transparent`}
            />
          ) : (
            <p className={`text-4xl font-bold ${notaColor(nota)}`}>{nota}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Columna 1: Documento original */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-3">📄 Documento original</h2>
          <div className="bg-gray-50 rounded-lg border border-gray-200 h-[420px] flex flex-col items-center justify-center text-center p-6">
            <span className="text-5xl mb-3">
              {ev.tipoArchivo === "MANUSCRITO" ? "✍️" : "📑"}
            </span>
            <p className="text-sm text-gray-600 font-medium">{ev.documento}</p>
            <p className="text-xs text-gray-400 mt-1">
              {ev.tipoArchivo} · Entregado {ev.fechaEntrega}
            </p>
            <p className="text-xs text-gray-400 mt-4 italic">
              (Vista previa del documento desde Google Drive)
            </p>
          </div>

          {/* Botón para subir foto del ensayo (manuscrito/escaneo) */}
          <label className="mt-4 block">
            <span className="text-xs text-gray-500">
              ¿Es un ensayo escrito a mano o escaneado? Sube la foto:
            </span>
            <input
              type="file"
              accept="image/*"
              disabled={subiendoImg}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onSubirImagen(file);
              }}
              className="mt-2 block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-brand-50 file:text-brand-700 file:font-medium hover:file:bg-brand-100 file:cursor-pointer disabled:opacity-60"
            />
            {subiendoImg && (
              <span className="text-xs text-brand-600 mt-1 block">
                Procesando imagen con IA… esto puede tardar unos segundos.
              </span>
            )}
          </label>  

          {/* Evaluar usando el archivo de Drive (si el trabajo vino de ahí) */}
          <button
            onClick={evaluarDesdeDrive}
            disabled={preparando}
            className="mt-3 w-full text-sm bg-brand-600 text-white rounded-lg py-2 hover:bg-brand-700 transition-colors disabled:opacity-60"
          >
            {preparando ? "Descargando de Drive y evaluando…" : "📁 Evaluar desde Google Drive"}
          </button>
        </div>

        {/* Columna 2: Texto extraído */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-3">🔍 Texto extraído por IA</h2>
          <div className="bg-gray-50 rounded-lg border border-gray-200 h-[420px] overflow-y-auto p-4">
            <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
              {ev.textoExtraido}
            </p>
          </div>
        </div>

        {/* Columna 3: Evaluación IA */}
        <div className={`bg-white rounded-xl border p-5 ${editando ? "border-brand-300 ring-2 ring-brand-100" : "border-gray-200"}`}>
          <h2 className="font-semibold text-gray-800 mb-3">
            🤖 Evaluación IA {editando && <span className="text-xs text-brand-600 font-normal">(editando)</span>}
          </h2>
          <div className="h-[420px] overflow-y-auto pr-1 space-y-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase mb-2">Criterios</p>
              <div className="space-y-2">
                {ev.criterios.map((c, i) => (
                  <div key={c.nombre} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{c.nombre}</span>
                    {editando ? (
                      <input
                        type="number" min={0} max={20} step={0.1}
                        value={c.nota}
                        onChange={(e) => setCriterioNota(i, Number(e.target.value))}
                        className="w-16 text-right text-sm font-bold border border-gray-300 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-brand-400"
                      />
                    ) : (
                      <span className={`text-sm font-bold ${notaColor(c.nota)}`}>{c.nota}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-green-600 uppercase mb-2">✓ Fortalezas</p>
              <ul className="space-y-1">
                {ev.fortalezas.map((f, i) => (
                  <li key={i} className="text-sm text-gray-600 flex gap-1.5">
                    <span className="text-green-500">•</span> {f}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-amber-600 uppercase mb-2">⚠ Aspectos por mejorar</p>
              <ul className="space-y-1">
                {ev.mejoras.map((m, i) => (
                  <li key={i} className="text-sm text-gray-600 flex gap-1.5">
                    <span className="text-amber-500">•</span> {m}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-brand-600 uppercase mb-2">💬 Retroalimentación personalizada</p>
              {editando ? (
                <textarea
                  value={ev.retroalimentacion}
                  onChange={(e) => setRetro(e.target.value)}
                  rows={6}
                  className="w-full text-sm text-gray-700 leading-relaxed border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-brand-400 resize-none"
                />
              ) : (
                <p className="text-sm text-gray-600 leading-relaxed bg-brand-50 rounded-lg p-3">
                  {ev.retroalimentacion}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        {editando ? (
          <>
            <button
              onClick={cancelarEdicion}
              disabled={guardando}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              onClick={guardar}
              disabled={guardando}
              className="px-5 py-2.5 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700 transition-colors disabled:opacity-60"
            >
              {guardando ? "Guardando…" : "Guardar cambios"}
            </button>
          </>
        ) : (
          <>
            <button
              onClick={iniciarEdicion}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              Editar evaluación
            </button>
            <button
              onClick={() => setAprobada(true)}
              disabled={aprobada}
              className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition-colors disabled:opacity-60"
            >
              {aprobada ? "✓ Evaluación aprobada" : "Aprobar evaluación"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
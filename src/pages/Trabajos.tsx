import { useState, useMemo } from "react";
import ProcesamientoMasivo from "../components/ProcesamientoMasivo";
import { getTrabajos, getCursos } from "../api/client";
import { useFetch } from "../api/useFetch";
import type { Trabajo } from "../types";
import { EstadoBadge, TipoBadge, ConfianzaBar } from "../components/Badges";
import { useNavigate } from "react-router-dom";
import BarraExportacion from "../components/BarraExportacion";
import { importarDesdeDrive } from "../api/client";

function notaColor(nota: number | null): string {
  if (nota === null) return "text-gray-400";
  if (nota >= 17) return "text-green-600";
  if (nota >= 14) return "text-brand-600";
  if (nota >= 11) return "text-amber-600";
  return "text-red-600";
}

// Convierte los enums MAYÚSCULAS del backend al formato del frontend
function mapEstado(estado: string): Trabajo["estado"] {
  return estado.toLowerCase() as Trabajo["estado"];
}

export default function Trabajos() {
  const { data: trabajosRaw, loading, error } = useFetch(getTrabajos);
  const { data: cursosData } = useFetch(getCursos);

  const [filtroCurso, setFiltroCurso] = useState<string>("todos");
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [importando, setImportando] = useState(false);

  const navigate = useNavigate();

  const lista = trabajosRaw ?? [];
  const cursos = cursosData ?? [];

  const pendientes = lista.filter(
    (t) => t.estado === "PENDIENTE" || t.estado === "PROCESANDO"
  ).length;

  async function onImportar() {
    setImportando(true);
    try {
      const r = await importarDesdeDrive("com"); // por defecto al curso "com"; se puede mejorar luego
      alert(`Se importaron ${r.importados} trabajos desde Drive.`);
      window.location.reload(); // recarga para ver los nuevos trabajos
    } catch (e) {
      alert("No se pudo importar: " + (e as Error).message);
    } finally {
      setImportando(false);
    }
  }

  const filtrados = useMemo(() => {
    return lista.filter((t) => {
      const okCurso = filtroCurso === "todos" || String(t.cursoId) === filtroCurso;
      const okEstado =
        filtroEstado === "todos" || mapEstado(t.estado) === filtroEstado;
      const okBusqueda =
        busqueda === "" ||
        t.alumno.toLowerCase().includes(busqueda.toLowerCase()) ||
        t.documento.toLowerCase().includes(busqueda.toLowerCase());
      return okCurso && okEstado && okBusqueda;
    });
  }, [lista, filtroCurso, filtroEstado, busqueda]);

  if (loading) {
    return (
      <div className="text-center text-gray-400 py-20">Cargando trabajos…</div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 py-20">
        Error al cargar: {error}. ¿Está corriendo el backend en el puerto 8080?
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">Trabajos</h1>
          <p className="text-gray-500">
            {filtrados.length} de {lista.length} trabajos
          </p>
        </div>
<div className="flex gap-2">
          <button
            onClick={onImportar}
            disabled={importando}
            className="px-5 py-2.5 rounded-lg border border-brand-300 text-brand-700 font-medium hover:bg-brand-50 transition-colors disabled:opacity-60"
          >
            {importando ? "Importando…" : "📁 Importar desde Drive"}
          </button>
          <button
            onClick={() => setProcesando(true)}
            disabled={pendientes === 0}
            className="px-5 py-2.5 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            🤖 Evaluar Todos los Trabajos
            {pendientes > 0 && (
              <span className="ml-2 bg-white/25 text-xs px-2 py-0.5 rounded-full">
                {pendientes}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="Buscar alumno o documento…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <select
          value={filtroCurso}
          onChange={(e) => setFiltroCurso(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="todos">Todos los cursos</option>
          {cursos.map((c) => (
            <option key={c.id} value={String(c.id)}>{c.nombre}</option>
          ))}
        </select>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="todos">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="procesando">Procesando</option>
          <option value="completado">Completado</option>
          <option value="requiere_revision">Requiere revisión</option>
        </select>
      </div>

      <BarraExportacion />

      {/* Tabla */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                <th className="text-left font-medium px-4 py-3">Alumno</th>
                <th className="text-left font-medium px-4 py-3">Documento</th>
                <th className="text-left font-medium px-4 py-3">Curso</th>
                <th className="text-left font-medium px-4 py-3">Entrega</th>
                <th className="text-left font-medium px-4 py-3">Tipo</th>
                <th className="text-left font-medium px-4 py-3">Estado</th>
                <th className="text-left font-medium px-4 py-3">Nota</th>
                <th className="text-left font-medium px-4 py-3">Confianza IA</th>
                <th className="text-left font-medium px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtrados.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">
                    {t.alumno}
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-[200px] truncate">
                    {t.documento}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {t.cursoNombre}
                  </td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {t.fechaEntrega}
                  </td>
                  <td className="px-4 py-3">
                    <TipoBadge tipo={t.tipoArchivo as Trabajo["tipoArchivo"]} />
                  </td>
                  <td className="px-4 py-3">
                    <EstadoBadge estado={mapEstado(t.estado)} />
                  </td>
                  <td className={`px-4 py-3 font-bold ${notaColor(t.notaSugerida)}`}>
                    {t.notaSugerida ?? "—"}
                  </td>
                  <td className="px-4 py-3"><ConfianzaBar valor={t.confianzaIA} /></td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate(`/trabajos/${t.id}`)}
                      className="text-brand-600 hover:text-brand-700 font-medium text-sm"
                    >
                      Revisar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtrados.length === 0 && (
          <div className="p-8 text-center text-gray-400 text-sm">
            No se encontraron trabajos con esos filtros.
          </div>
        )}
      </div>

      {procesando && (
        <ProcesamientoMasivo
          total={pendientes}
          onClose={() => setProcesando(false)}
          onTerminar={() => {
            // En la versión real aquí refrescaríamos los datos desde el backend
          }}
        />
      )}
    </div>
  );
}
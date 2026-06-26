import { useState } from "react";
import { exportarExcel, exportarPDF } from "../api/client";

export default function BarraExportacion() {
  const [descargando, setDescargando] = useState<string | null>(null);

  async function descargar(tipo: "excel" | "pdf") {
    setDescargando(tipo);
    try {
      if (tipo === "excel") await exportarExcel();
      else await exportarPDF();
    } catch (e) {
      alert("Error al exportar: " + (e as Error).message);
    } finally {
      setDescargando(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-2 mb-5">
      <button
        onClick={() => descargar("excel")}
        disabled={descargando !== null}
        className="px-3 py-2 rounded-lg border border-green-300 text-green-700 text-sm font-medium hover:bg-green-50 transition-colors bg-white disabled:opacity-60"
      >
        {descargando === "excel" ? "Generando…" : "📊 Exportar Excel"}
      </button>
      <button
        onClick={() => descargar("pdf")}
        disabled={descargando !== null}
        className="px-3 py-2 rounded-lg border border-red-300 text-red-700 text-sm font-medium hover:bg-red-50 transition-colors bg-white disabled:opacity-60"
      >
        {descargando === "pdf" ? "Generando…" : "📄 Exportar PDF"}
      </button>
    </div>
  );
}
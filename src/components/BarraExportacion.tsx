import {
    exportarExcel,
    exportarPDF,
    exportarRetroalimentaciones,
  } from "../data/exportar";
  
  interface Props {
    cursoId: string | "todos";
  }
  
  export default function BarraExportacion({ cursoId }: Props) {
    const botones = [
      { label: "📊 Exportar Excel", fn: () => exportarExcel(cursoId), clase: "border-green-300 text-green-700 hover:bg-green-50" },
      { label: "📄 Exportar PDF", fn: () => exportarPDF(cursoId), clase: "border-red-300 text-red-700 hover:bg-red-50" },
      { label: "💬 Descargar retroalimentaciones", fn: () => exportarRetroalimentaciones(cursoId), clase: "border-brand-300 text-brand-700 hover:bg-brand-50" },
    ];
  
    return (
      <div className="flex flex-wrap gap-2 mb-5">
        {botones.map((b) => (
          <button
            key={b.label}
            onClick={b.fn}
            className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors bg-white ${b.clase}`}
          >
            {b.label}
          </button>
        ))}
      </div>
    );
  }
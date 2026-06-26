import type { EstadoTrabajo, TipoArchivo } from "../types";

const estadoConfig: Record<EstadoTrabajo, { label: string; clase: string }> = {
  pendiente: { label: "Pendiente", clase: "bg-gray-100 text-gray-600" },
  procesando: { label: "Procesando", clase: "bg-blue-100 text-blue-700" },
  completado: { label: "Completado", clase: "bg-green-100 text-green-700" },
  requiere_revision: { label: "Requiere revisión", clase: "bg-amber-100 text-amber-700" },
};

export function EstadoBadge({ estado }: { estado: EstadoTrabajo }) {
  const c = estadoConfig[estado];
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${c.clase}`}>
      {c.label}
    </span>
  );
}

const tipoIcono: Record<TipoArchivo, string> = {
  PDF: "📕",
  DOCX: "📘",
  JPG: "🖼️",
  PNG: "🖼️",
  ESCANEADO: "📄",
  MANUSCRITO: "✍️",
};

export function TipoBadge({ tipo }: { tipo: TipoArchivo }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600">
      <span>{tipoIcono[tipo]}</span>
      {tipo}
    </span>
  );
}

export function ConfianzaBar({ valor }: { valor: number | null }) {
  if (valor === null) return <span className="text-gray-400 text-sm">—</span>;
  const color =
    valor >= 90 ? "bg-green-500" : valor >= 80 ? "bg-brand-500" : "bg-amber-500";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${valor}%` }} />
      </div>
      <span className="text-xs text-gray-600">{valor}%</span>
    </div>
  );
}
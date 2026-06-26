import { getCursos } from "../api/client";
import { useFetch } from "../api/useFetch";

const colores: Record<string, string> = {
  com: "from-blue-500 to-blue-600",
  lit: "from-purple-500 to-purple-600",
  his: "from-amber-500 to-orange-600",
  red: "from-emerald-500 to-green-600",
};

function notaColor(nota: number): string {
  if (nota >= 17) return "text-green-600";
  if (nota >= 14) return "text-brand-600";
  if (nota >= 11) return "text-amber-600";
  return "text-red-600";
}

export default function Cursos() {
  const { data, loading, error } = useFetch(getCursos);

  if (loading) {
    return <div className="text-center text-gray-400 py-20">Cargando cursos…</div>;
  }
  if (error) {
    return (
      <div className="text-center text-red-500 py-20">
        Error al cargar: {error}. ¿Está corriendo el backend?
      </div>
    );
  }

  const cursos = data ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Cursos</h1>
      <p className="text-gray-500 mb-6">Estado de evaluación por curso</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
        {cursos.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className={`bg-gradient-to-r ${colores[c.codigo] ?? "from-gray-500 to-gray-600"} px-5 py-4`}>
              <h2 className="text-lg font-bold text-white">{c.nombre}</h2>
            </div>

            <div className="p-5">
              <div className="grid grid-cols-3 gap-4 mb-4">
                <Stat label="Alumnos" value={c.cantidadAlumnos} />
                <Stat label="Trabajos" value={c.cantidadTrabajos} />
                <Stat label="Promedio" value={c.promedio} className={notaColor(c.promedio)} />
              </div>

              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    c.evaluado
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {c.evaluado ? "✓ Evaluado" : "⏳ Pendiente"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({
  label, value, className = "text-gray-800",
}: {
  label: string; value: number; className?: string;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-xl font-bold ${className}`}>{value}</p>
    </div>
  );
}
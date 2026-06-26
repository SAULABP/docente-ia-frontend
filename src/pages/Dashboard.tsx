import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";
import MetricCard from "../components/MetricCard";
import { getDashboard } from "../api/client";
import { useFetch } from "../api/useFetch";

const COLORS = ["#3b6fed", "#22c55e", "#f59e0b", "#ef4444"];

export default function Dashboard() {
  const { data, loading, error } = useFetch(getDashboard);

  if (loading) {
    return <div className="text-center text-gray-400 py-20">Cargando dashboard…</div>;
  }
  if (error || !data) {
    return (
      <div className="text-center text-red-500 py-20">
        Error al cargar: {error ?? "sin datos"}. ¿Está corriendo el backend?
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Dashboard</h1>
      <p className="text-gray-500 mb-6">Resumen general de evaluaciones</p>

      {/* Tarjetas de métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <MetricCard icon="📥" label="Trabajos pendientes" value={data.pendientes} accent="bg-amber-500" />
        <MetricCard icon="✅" label="Trabajos procesados" value={data.procesados} accent="bg-green-500" />
        <MetricCard icon="🎓" label="Alumnos evaluados" value={data.alumnosEvaluados} accent="bg-brand-500" />
        <MetricCard icon="📈" label="Promedio general" value={data.promedioGeneral} accent="bg-indigo-500" />
        <MetricCard icon="⏱️" label="Horas ahorradas" value={`${data.horasAhorradas} h`} hint="gracias a la IA" accent="bg-purple-500" />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Distribución de notas</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.distribucionNotas}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="rango" fontSize={12} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#3b6fed" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Estado de evaluaciones</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data.estadoEvaluaciones} dataKey="value" nameKey="name"
                cx="50%" cy="50%" outerRadius={90} label
              >
                {data.estadoEvaluaciones.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 lg:col-span-2">
          <h2 className="font-semibold text-gray-800 mb-4">Rendimiento por curso</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.rendimientoPorCurso} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis type="number" domain={[0, 20]} fontSize={12} />
              <YAxis type="category" dataKey="curso" fontSize={12} width={120} />
              <Tooltip />
              <Bar dataKey="promedio" fill="#22c55e" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
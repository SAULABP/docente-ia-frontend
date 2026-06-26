import { trabajos } from "./trabajos";
import { cursos } from "./cursos";

export function getMetricas() {
  const pendientes = trabajos.filter(
    (t) => t.estado === "pendiente" || t.estado === "procesando"
  ).length;

  const procesados = trabajos.filter(
    (t) => t.estado === "completado" || t.estado === "requiere_revision"
  ).length;

  const evaluados = trabajos.filter((t) => t.notaSugerida !== null);

  const promedioGeneral =
    evaluados.length > 0
      ? evaluados.reduce((s, t) => s + (t.notaSugerida ?? 0), 0) / evaluados.length
      : 0;

  // Estimación: ~12 min de corrección manual ahorrados por trabajo procesado
  const horasAhorradas = Math.round((procesados * 12) / 60);

  return {
    pendientes,
    procesados,
    alumnosEvaluados: evaluados.length,
    promedioGeneral: Math.round(promedioGeneral * 10) / 10,
    horasAhorradas,
  };
}

// Distribución de notas por rangos (escala 0-20)
export function getDistribucionNotas() {
  const rangos = [
    { rango: "0-10", min: 0, max: 10, cantidad: 0 },
    { rango: "11-13", min: 11, max: 13, cantidad: 0 },
    { rango: "14-16", min: 14, max: 16, cantidad: 0 },
    { rango: "17-20", min: 17, max: 20, cantidad: 0 },
  ];
  trabajos.forEach((t) => {
    if (t.notaSugerida === null) return;
    const r = rangos.find((r) => t.notaSugerida! >= r.min && t.notaSugerida! <= r.max);
    if (r) r.cantidad++;
  });
  return rangos.map(({ rango, cantidad }) => ({ rango, cantidad }));
}

// Estado de las evaluaciones (para el gráfico de torta)
export function getEstadoEvaluaciones() {
  const conteo: Record<string, number> = {};
  trabajos.forEach((t) => {
    conteo[t.estado] = (conteo[t.estado] ?? 0) + 1;
  });
  const labels: Record<string, string> = {
    pendiente: "Pendiente",
    procesando: "Procesando",
    completado: "Completado",
    requiere_revision: "Requiere revisión",
  };
  return Object.entries(conteo).map(([estado, value]) => ({
    name: labels[estado] ?? estado,
    value,
  }));
}

// Promedio por curso (para el gráfico de barras de rendimiento)
export function getRendimientoPorCurso() {
  return cursos.map((c) => ({ curso: c.nombre, promedio: c.promedio }));
}
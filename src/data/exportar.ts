import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { trabajos } from "./trabajos";
import { cursos } from "./cursos";
import { getEvaluacion } from "./evaluaciones";

const nombreCurso: Record<string, string> = Object.fromEntries(
  cursos.map((c) => [c.id, c.nombre])
);

const labelEstado: Record<string, string> = {
  pendiente: "Pendiente",
  procesando: "Procesando",
  completado: "Completado",
  requiere_revision: "Requiere revisión",
};

// Filtra trabajos por curso (o todos)
function filtrarPorCurso(cursoId: string | "todos") {
  return cursoId === "todos"
    ? trabajos
    : trabajos.filter((t) => t.cursoId === cursoId);
}

// 1) Exportar a Excel
export function exportarExcel(cursoId: string | "todos" = "todos") {
  const datos = filtrarPorCurso(cursoId).map((t) => ({
    Alumno: t.alumno,
    Documento: t.documento,
    Curso: nombreCurso[t.cursoId],
    "Fecha de entrega": t.fechaEntrega,
    Tipo: t.tipoArchivo,
    Estado: labelEstado[t.estado],
    "Nota sugerida": t.notaSugerida ?? "",
    "Confianza IA (%)": t.confianzaIA ?? "",
  }));

  const ws = XLSX.utils.json_to_sheet(datos);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Trabajos");
  const sufijo = cursoId === "todos" ? "todos" : nombreCurso[cursoId];
  XLSX.writeFile(wb, `DocenteIA_${sufijo}.xlsx`);
}

// 2) Exportar a PDF (tabla de notas)
export function exportarPDF(cursoId: string | "todos" = "todos") {
  const doc = new jsPDF();
  const datos = filtrarPorCurso(cursoId);
  const titulo =
    cursoId === "todos" ? "Reporte general" : `Reporte: ${nombreCurso[cursoId]}`;

  doc.setFontSize(16);
  doc.text("Docente IA", 14, 18);
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(titulo, 14, 25);
  doc.text(`Generado: ${new Date().toLocaleDateString("es-PE")}`, 14, 31);

  autoTable(doc, {
    startY: 37,
    head: [["Alumno", "Documento", "Estado", "Nota", "Confianza"]],
    body: datos.map((t) => [
      t.alumno,
      t.documento,
      labelEstado[t.estado],
      t.notaSugerida?.toString() ?? "—",
      t.confianzaIA ? `${t.confianzaIA}%` : "—",
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [59, 111, 237] },
  });

  const sufijo = cursoId === "todos" ? "todos" : nombreCurso[cursoId];
  doc.save(`DocenteIA_${sufijo}.pdf`);
}

// 3) Descargar todas las retroalimentaciones (PDF con feedback completo)
export function exportarRetroalimentaciones(cursoId: string | "todos" = "todos") {
  const doc = new jsPDF();
  const datos = filtrarPorCurso(cursoId).filter((t) => t.notaSugerida !== null);

  doc.setFontSize(16);
  doc.text("Docente IA — Retroalimentaciones", 14, 18);

  let y = 30;
  datos.forEach((t) => {
    const idNum = parseInt(t.id.replace("t", ""), 10);
    const ev = getEvaluacion(idNum, t.notaSugerida ?? 14);

    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(12);
    doc.setTextColor(30);
    doc.text(`${t.alumno} — Nota: ${t.notaSugerida}`, 14, y);
    y += 6;

    doc.setFontSize(9);
    doc.setTextColor(90);
    const lineas = doc.splitTextToSize(ev.retroalimentacion, 180);
    doc.text(lineas, 14, y);
    y += lineas.length * 5 + 8;
  });

  const sufijo = cursoId === "todos" ? "todos" : nombreCurso[cursoId];
  doc.save(`DocenteIA_Retroalimentaciones_${sufijo}.pdf`);
}

// 4) Generar reporte del curso (resumen estadístico en PDF)
export function generarReporteCurso(cursoId: string) {
  const curso = cursos.find((c) => c.id === cursoId);
  if (!curso) return;
  const datos = trabajos.filter((t) => t.cursoId === cursoId);
  const evaluados = datos.filter((t) => t.notaSugerida !== null);
  const promedio =
    evaluados.length > 0
      ? evaluados.reduce((s, t) => s + (t.notaSugerida ?? 0), 0) / evaluados.length
      : 0;
  const aprobados = evaluados.filter((t) => (t.notaSugerida ?? 0) >= 11).length;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(`Reporte del curso: ${curso.nombre}`, 14, 18);
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generado: ${new Date().toLocaleDateString("es-PE")}`, 14, 26);

  autoTable(doc, {
    startY: 34,
    head: [["Indicador", "Valor"]],
    body: [
      ["Total de alumnos", curso.cantidadAlumnos.toString()],
      ["Trabajos entregados", datos.length.toString()],
      ["Trabajos evaluados", evaluados.length.toString()],
      ["Promedio del curso", (Math.round(promedio * 10) / 10).toString()],
      ["Aprobados (≥11)", aprobados.toString()],
      ["Desaprobados (<11)", (evaluados.length - aprobados).toString()],
    ],
    styles: { fontSize: 10 },
    headStyles: { fillColor: [34, 197, 94] },
  });

  doc.save(`DocenteIA_Reporte_${curso.nombre}.pdf`);
}
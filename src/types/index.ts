export type EstadoTrabajo =
  | "pendiente"
  | "procesando"
  | "completado"
  | "requiere_revision";

export type TipoArchivo = "PDF" | "DOCX" | "JPG" | "PNG" | "ESCANEADO" | "MANUSCRITO";

export interface Curso {
  id: string;
  nombre: string;
  cantidadAlumnos: number;
  cantidadTrabajos: number;
  promedio: number;
  evaluado: boolean;
}

export interface Trabajo {
  id: string;
  alumno: string;
  documento: string;
  fechaEntrega: string;
  tipoArchivo: TipoArchivo;
  cursoId: string;
  estado: EstadoTrabajo;
  notaSugerida: number | null;
  confianzaIA: number | null;
}
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";
// Lee el token guardado y arma las cabeceras de autenticación
function authHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
export interface TrabajoAPI {
  id: number;
  alumno: string;
  documento: string;
  fechaEntrega: string;
  tipoArchivo: string;
  cursoNombre: string;
  cursoId: number;
  estado: string;
  notaSugerida: number | null;
  confianzaIA: number | null;
}

export interface CursoAPI {
  id: number;
  nombre: string;
  codigo: string;
  cantidadAlumnos: number;
  cantidadTrabajos: number;
  promedio: number;
  evaluado: boolean;
}

export async function getTrabajos(): Promise<TrabajoAPI[]> {
  const res = await fetch(`${BASE_URL}/trabajos`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error al cargar trabajos");
  return res.json();
}

export async function getCursos(): Promise<CursoAPI[]> {
  const res = await fetch(`${BASE_URL}/cursos`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error al cargar cursos");
  return res.json();
}
export interface DashboardAPI {
  pendientes: number;
  procesados: number;
  alumnosEvaluados: number;
  promedioGeneral: number;
  horasAhorradas: number;
  distribucionNotas: { rango: string; cantidad: number }[];
  estadoEvaluaciones: { name: string; value: number }[];
  rendimientoPorCurso: { curso: string; promedio: number }[];
}

export async function getDashboard(): Promise<DashboardAPI> {
  const res = await fetch(`${BASE_URL}/dashboard`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error al cargar el dashboard");
  return res.json();
}

export interface CriterioAPI {
  nombre: string;
  nota: number;
}

export interface EvaluacionAPI {
  id: number;
  trabajoId: number;
  alumno: string;
  documento: string;
  cursoNombre: string;
  tipoArchivo: string;
  fechaEntrega: string;
  notaSugerida: number | null;
  textoExtraido: string;
  retroalimentacion: string;
  criterios: CriterioAPI[];
  fortalezas: string[];
  mejoras: string[];
}

export async function getEvaluacion(trabajoId: string): Promise<EvaluacionAPI> {
  const res = await fetch(`${BASE_URL}/trabajos/${trabajoId}/evaluacion`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error al cargar la evaluación");
  return res.json();
}

export async function guardarEvaluacion(
  trabajoId: string,
  data: EvaluacionAPI
): Promise<EvaluacionAPI> {
  const res = await fetch(`${BASE_URL}/trabajos/${trabajoId}/evaluacion`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al guardar la evaluación");
  return res.json();
}
export interface AuthResponse {
  token: string;
  nombre: string;
  email: string;
}

export async function registrar(
  nombre: string, email: string, password: string
): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Error al registrarse");
  }
  return res.json();
}

export async function login(
  email: string, password: string
): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Credenciales incorrectas");
  }
  return res.json();
}

export async function subirImagenTrabajo(
  trabajoId: string,
  file: File
): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/trabajos/${trabajoId}/imagen`, {
    method: "POST",
    headers: authHeaders(), // NO ponemos Content-Type: el navegador lo arma solo para FormData
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Error al subir la imagen");
  }
}

export interface DriveEstado {
  conectado: boolean;
  carpetaNombre: string;
  carpetaId: string;
}

export interface DriveArchivo {
  id: string;
  nombre: string;
  tipo: string;
}

export async function getDriveEstado(): Promise<DriveEstado> {
  const res = await fetch(`${BASE_URL}/drive/estado`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error al consultar estado de Drive");
  return res.json();
}

export async function getDriveUrlConexion(): Promise<string> {
  const res = await fetch(`${BASE_URL}/drive/conectar`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error al obtener URL de conexión");
  const data = await res.json();
  return data.url;
}

export async function getDriveArchivos(): Promise<{ cantidad: number; archivos: DriveArchivo[] }> {
  const res = await fetch(`${BASE_URL}/drive/archivos`, { headers: authHeaders() });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Error al listar archivos");
  }
  return res.json();
}

export interface DriveCarpeta {
  id: string;
  nombre: string;
}

export async function getDriveCarpetas(): Promise<DriveCarpeta[]> {
  const res = await fetch(`${BASE_URL}/drive/carpetas`, { headers: authHeaders() });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Error al listar carpetas");
  }
  return res.json();
}

export async function seleccionarDriveCarpeta(id: string, nombre: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/drive/carpeta`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ id, nombre }),
  });
  if (!res.ok) throw new Error("Error al seleccionar carpeta");
}

export async function importarDesdeDrive(cursoId: string): Promise<{ importados: number }> {
  const res = await fetch(`${BASE_URL}/drive/importar`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ cursoId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Error al importar");
  }
  return res.json();
}

export async function prepararTrabajoDrive(trabajoId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/drive/preparar/${trabajoId}`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Error al preparar el trabajo");
  }
}

// Descarga un archivo del backend (con token) y dispara la descarga en el navegador
async function descargarArchivo(endpoint: string, nombreArchivo: string) {
  const res = await fetch(`${BASE_URL}${endpoint}`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error al descargar el archivo");

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export function exportarExcel() {
  return descargarArchivo("/export/excel", "DocenteIA_trabajos.xlsx");
}

export function exportarPDF() {
  return descargarArchivo("/export/pdf", "DocenteIA_trabajos.pdf");
}
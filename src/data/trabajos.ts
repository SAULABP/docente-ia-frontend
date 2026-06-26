import type { Trabajo, EstadoTrabajo, TipoArchivo } from "../types";

const nombres = [
  "Valentina Quispe", "Mateo Huamán", "Camila Mamani", "Sebastián Flores",
  "Luciana Vargas", "Diego Condori", "Fernanda Rojas", "Adriano Ccahuana",
  "Mía Sánchez", "Joaquín Apaza", "Antonella Chávez", "Thiago Ramos",
  "Isabella Ticona", "Benjamín Castro", "Emilia Cusi", "Gael Paredes",
  "Renata Quenta", "Santiago Yupanqui", "Alondra Ñahui", "Maximiliano Soto",
  "Doménica Choque", "Liam Pumacahua", "Zoe Calderón", "Bruno Atau",
  "Ariana Cáceres", "Dylan Mendoza", "Catalina Llanos", "Iker Salas",
  "Romina Huanca", "Alessandro Pérez", "Julieta Choquehuanca", "Facundo Reyes",
  "Sofía Bautista", "Lucas Mamani", "Martina Achata", "Nicolás Vilca",
  "Victoria Espinoza", "Emiliano Tito", "Abril Quispe", "Tomás Gutiérrez",
  "Rafaela Coaquira", "Agustín Ramírez", "Florencia Mamani", "Vicente Aroni",
  "Constanza Huillca", "Samuel Inca", "Amanda Surco", "Matías Cahuana",
  "Olivia Pacori", "Daniel Quispe",
];

const cursoIds = ["com", "lit", "his", "red"];
const tipos: TipoArchivo[] = ["PDF", "DOCX", "JPG", "PNG", "ESCANEADO", "MANUSCRITO"];
const estados: EstadoTrabajo[] = [
  "completado", "completado", "completado", "completado",
  "requiere_revision", "pendiente", "procesando",
];

const titulos = [
  "Ensayo sobre la identidad andina",
  "Análisis de 'Los ríos profundos'",
  "La Independencia del Perú",
  "Reseña crítica de Arguedas",
  "El rol de la mujer en la sociedad",
  "Comentario de texto argumentativo",
  "La migración interna en el Perú",
  "Ensayo sobre el cambio climático",
  "Análisis del poema 'Masa'",
  "La Guerra del Pacífico",
];

// Genera fecha aleatoria de los últimos 10 días
function fechaReciente(i: number): string {
  const d = new Date();
  d.setDate(d.getDate() - (i % 10));
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const trabajos: Trabajo[] = nombres.map((alumno, i) => {
  const estado = estados[i % estados.length];
  const tieneNota = estado === "completado" || estado === "requiere_revision";
  return {
    id: `t${i + 1}`,
    alumno,
    documento: titulos[i % titulos.length],
    fechaEntrega: fechaReciente(i),
    tipoArchivo: tipos[i % tipos.length],
    cursoId: cursoIds[i % cursoIds.length],
    estado,
    notaSugerida: tieneNota ? Math.round((11 + Math.random() * 9) * 10) / 10 : null,
    confianzaIA: tieneNota ? Math.round((78 + Math.random() * 21)) : null,
  };
});
import type { Curso } from "../types";

export const cursos: Curso[] = [
  {
    id: "com",
    nombre: "Comunicación",
    cantidadAlumnos: 14,
    cantidadTrabajos: 14,
    promedio: 15.2,
    evaluado: true,
  },
  {
    id: "lit",
    nombre: "Literatura",
    cantidadAlumnos: 12,
    cantidadTrabajos: 12,
    promedio: 16.4,
    evaluado: true,
  },
  {
    id: "his",
    nombre: "Historia",
    cantidadAlumnos: 13,
    cantidadTrabajos: 13,
    promedio: 13.8,
    evaluado: false,
  },
  {
    id: "red",
    nombre: "Redacción Académica",
    cantidadAlumnos: 11,
    cantidadTrabajos: 11,
    promedio: 14.6,
    evaluado: false,
  },
];
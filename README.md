# docente-ia-frontend

Interfaz web de Docente IA, una herramienta para que docentes de Comunicación de secundaria corrijan ensayos con apoyo de IA. Consume la API de [docente-ia-backend](https://github.com/SAULABP/docente-ia-backend).

## Pantallas

| Pantalla | Para qué sirve |
|---|---|
| Dashboard | Trabajos pendientes y procesados, promedio general, distribución de notas y rendimiento por curso |
| Trabajos | Listado con filtros por curso y estado, búsqueda por alumno o documento, importación desde Drive y exportación a Excel o PDF |
| Revisión | La pantalla central: imagen original del ensayo, texto transcrito por la IA, nota y criterios editables, fortalezas, mejoras y retroalimentación |
| Cursos | Estado de evaluación por curso: alumnos, trabajos y promedio |
| Google Drive | Conexión de la cuenta y selección de la carpeta donde están los ensayos |

## Flujo de revisión

El docente abre un trabajo y, si todavía no tiene foto, la sube o la trae desde Drive. El backend genera la evaluación con Gemini y la pantalla la muestra al lado del documento original, para comparar lo que dice el alumno con lo que propone la IA. Nota, criterios y comentarios se pueden corregir antes de guardar; lo guardado es lo que vale, no la propuesta inicial.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 3 · React Router 7 · Recharts

## Estructura

```
src/
├── api/        cliente HTTP y hook useFetch
├── auth/       contexto de sesión y rutas protegidas
├── components/ tarjetas, badges y barra de exportación
├── layout/     estructura general y menú lateral
├── pages/      una página por pantalla
└── types/
```

## Correrlo en local

Requisitos: Node.js y el backend corriendo.

```bash
npm install
npm run dev
```

Queda en `http://localhost:5173`.

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API. Si no se define, usa `http://localhost:8080/api` |

El despliegue está pensado para Vercel; `vercel.json` redirige todas las rutas a `index.html` para que React Router funcione al recargar.

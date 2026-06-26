export interface DriveState {
    conectado: boolean;
    carpeta: string;
    ultimaSync: string;
    archivosEncontrados: number;
    archivosNuevos: number;
  }
  
  export const driveInicial: DriveState = {
    conectado: false,
    carpeta: "Ensayos 5to Secundaria",
    ultimaSync: "Hace 5 minutos",
    archivosEncontrados: 48,
    archivosNuevos: 12,
  };
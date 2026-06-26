export interface Criterio {
    nombre: string;
    nota: number; // sobre 20
  }
  
  export interface Evaluacion {
    textoExtraido: string;
    criterios: Criterio[];
    fortalezas: string[];
    mejoras: string[];
    retroalimentacion: string;
  }
  
  const textosEjemplo = [
    `La identidad andina representa uno de los pilares fundamentales de nuestra cultura nacional. A lo largo de la historia, las comunidades del Ande han mantenido vivas sus tradiciones, su lengua y su cosmovisión, resistiendo procesos de aculturación. En el presente ensayo se argumenta que reconocer esta identidad no es un acto de nostalgia, sino una necesidad para construir un país verdaderamente inclusivo.
  
  Por un lado, el idioma quechua sigue siendo hablado por millones de peruanos, lo cual demuestra su vigencia. Por otro lado, las festividades tradicionales evidencian una continuidad cultural que merece ser valorada en las aulas.`,
  
    `José María Arguedas logra en "Los ríos profundos" una síntesis entre el mundo indígena y el mundo occidental. La novela, narrada desde la mirada de Ernesto, nos sumerge en el conflicto entre dos universos culturales. El río, símbolo recurrente, representa tanto la pureza como la fuerza de la naturaleza andina.
  
  A lo largo de la obra, el autor utiliza el lenguaje como puente entre ambas culturas, incorporando términos quechuas que enriquecen la narración y refuerzan la identidad del protagonista.`,
  
    `La Independencia del Perú fue un proceso complejo que no puede explicarse únicamente por la acción de los libertadores extranjeros. Si bien San Martín y Bolívar tuvieron un rol decisivo, las juntas locales y los movimientos internos también contribuyeron al proceso emancipador.
  
  En este ensayo sostengo que la independencia debe entenderse como un fenómeno con múltiples causas: económicas, sociales y políticas, que se entrelazaron a lo largo de varias décadas.`,
  ];
  
  const fortalezasPool = [
    "Tesis clara y bien definida desde la introducción",
    "Uso adecuado de conectores lógicos",
    "Buen manejo del vocabulario académico",
    "Argumentos respaldados con ejemplos concretos",
    "Estructura coherente entre párrafos",
    "Cierre que retoma la idea principal",
  ];
  
  const mejorasPool = [
    "Incluir más fuentes o citas para respaldar los argumentos",
    "Revisar la concordancia en algunos párrafos",
    "Profundizar en la conclusión",
    "Variar la estructura de las oraciones para mayor fluidez",
    "Corregir algunos errores de tildación",
    "Desarrollar más el segundo argumento",
  ];
  
  // Selección determinista según el índice del trabajo
  function pick<T>(arr: T[], seed: number, cantidad: number): T[] {
    const res: T[] = [];
    for (let i = 0; i < cantidad; i++) {
      res.push(arr[(seed + i) % arr.length]);
    }
    return res;
  }
  
  export function getEvaluacion(idNumerico: number, notaBase: number): Evaluacion {
    // Genera notas por criterio alrededor de la nota base
    const variacion = (offset: number) => {
      const n = notaBase + offset;
      return Math.max(8, Math.min(20, Math.round(n * 10) / 10));
    };
  
    const criterios: Criterio[] = [
      { nombre: "Ortografía", nota: variacion(((idNumerico % 3) - 1) * 0.8) },
      { nombre: "Coherencia", nota: variacion(((idNumerico % 4) - 1.5) * 0.6) },
      { nombre: "Argumentación", nota: variacion(((idNumerico % 5) - 2) * 0.5) },
      { nombre: "Redacción", nota: variacion(((idNumerico % 3) - 1) * 0.7) },
      { nombre: "Creatividad", nota: variacion(((idNumerico % 4) - 1.5) * 0.9) },
    ];
  
    return {
      textoExtraido: textosEjemplo[idNumerico % textosEjemplo.length],
      criterios,
      fortalezas: pick(fortalezasPool, idNumerico, 3),
      mejoras: pick(mejorasPool, idNumerico + 2, 2),
      retroalimentacion: `El trabajo demuestra un esfuerzo notable y un manejo aceptable del tema. La argumentación se sostiene a lo largo del texto, aunque se recomienda reforzar las ideas con evidencia adicional. Con una revisión de los aspectos señalados, el trabajo puede alcanzar un nivel sobresaliente. ¡Buen trabajo!`,
    };
  }
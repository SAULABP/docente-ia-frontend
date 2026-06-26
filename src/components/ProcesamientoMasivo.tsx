import { useState, useEffect, useRef } from "react";

interface Props {
  total: number;
  onClose: () => void;
  onTerminar: () => void;
}

export default function ProcesamientoMasivo({ total, onClose, onTerminar }: Props) {
  const [actual, setActual] = useState(0);
  const [terminado, setTerminado] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    // Procesa ~1 trabajo cada 120ms (animación)
    intervalRef.current = window.setInterval(() => {
      setActual((a) => {
        if (a >= total) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setTerminado(true);
          return total;
        }
        return a + 1;
      });
    }, 120);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [total]);

  const porcentaje = Math.round((actual / total) * 100);
  const restantesSeg = Math.ceil((total - actual) * 0.12);
  const minutos = Math.floor(restantesSeg / 60);
  const segundos = restantesSeg % 60;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-7">
        {!terminado ? (
          <>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-full bg-brand-50 flex items-center justify-center">
                <span className="text-2xl animate-pulse">🤖</span>
              </div>
              <div>
                <h2 className="font-bold text-gray-800">Evaluando trabajos con IA</h2>
                <p className="text-sm text-gray-500">No cierres esta ventana</p>
              </div>
            </div>

            {/* Barra de progreso */}
            <div className="mb-3">
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">
                  Procesando {actual} de {total} trabajos
                </span>
                <span className="font-semibold text-brand-600">{porcentaje}%</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-150 ease-out"
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
            </div>

            <p className="text-sm text-gray-500 text-center mt-4">
              ⏱️ Tiempo restante estimado:{" "}
              <span className="font-medium text-gray-700">
                {minutos > 0 ? `${minutos} min ` : ""}{segundos} seg
              </span>
            </p>
          </>
        ) : (
          <div className="text-center py-2">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h2 className="font-bold text-gray-800 text-lg mb-1">
              ¡Evaluación completada!
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Se procesaron {total} trabajos correctamente.
            </p>
            <button
              onClick={() => {
                onTerminar();
                onClose();
              }}
              className="px-5 py-2.5 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700 transition-colors"
            >
              Ver resultados
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
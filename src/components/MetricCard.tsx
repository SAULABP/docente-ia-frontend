interface Props {
    icon: string;
    label: string;
    value: string | number;
    hint?: string;
    accent?: string; // clase de color para la barra/icono
  }
  
  export default function MetricCard({ icon, label, value, hint, accent = "bg-brand-500" }: Props) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
        <div className={`w-11 h-11 rounded-lg ${accent} text-white flex items-center justify-center text-xl shrink-0`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-800 leading-tight">{value}</p>
          {hint && <p className="text-xs text-gray-400 mt-0.5">{hint}</p>}
        </div>
      </div>
    );
  }
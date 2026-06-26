import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
const enlaces = [
  { to: "/", label: "Dashboard", icon: "📊" },
  { to: "/drive", label: "Google Drive", icon: "📁" },
  { to: "/cursos", label: "Cursos", icon: "📚" },
  { to: "/trabajos", label: "Trabajos", icon: "📝" },
];

export default function Sidebar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function cerrarSesion() {
    logout();
    navigate("/login");
  }

  // Iniciales del nombre para el avatar
  const iniciales = usuario?.nombre
    ? usuario.nombre.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "?";
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="h-16 flex items-center gap-2 px-6 border-b border-gray-200">
        <span className="text-2xl">🎓</span>
        <span className="text-lg font-bold text-brand-600">Docente IA</span>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {enlaces.map((e) => (
          <NavLink
            key={e.to}
            to={e.to}
            end={e.to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`
            }
          >
            <span className="text-lg">{e.icon}</span>
            {e.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-brand-500 text-white flex items-center justify-center font-semibold text-sm">
            {iniciales}
          </div>
          <div className="text-sm min-w-0">
            <p className="font-medium text-gray-800 truncate">{usuario?.nombre ?? "Docente"}</p>
            <p className="text-gray-500 text-xs truncate">{usuario?.email ?? ""}</p>
          </div>
        </div>
        <button
          onClick={cerrarSesion}
          className="w-full text-sm text-gray-600 hover:text-red-600 border border-gray-200 hover:border-red-200 rounded-lg py-2 transition-colors"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
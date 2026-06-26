import { createContext, useContext, useState, type ReactNode } from "react";
import {
  login as apiLogin,
  registrar as apiRegistrar,
  type AuthResponse,
} from "../api/client";

interface Usuario {
  nombre: string;
  email: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  login: (email: string, password: string) => Promise<void>;
  registrar: (nombre: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Inicializa desde localStorage si ya había sesión
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const guardado = localStorage.getItem("usuario");
    return guardado ? JSON.parse(guardado) : null;
  });

  function guardarSesion(data: AuthResponse) {
    localStorage.setItem("token", data.token);
    const u = { nombre: data.nombre, email: data.email };
    localStorage.setItem("usuario", JSON.stringify(u));
    setUsuario(u);
  }

  async function login(email: string, password: string) {
    const data = await apiLogin(email, password);
    guardarSesion(data);
  }

  async function registrar(nombre: string, email: string, password: string) {
    const data = await apiRegistrar(nombre, email, password);
    guardarSesion(data);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook para usar la autenticación desde cualquier componente
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
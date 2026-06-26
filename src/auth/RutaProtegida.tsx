import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import type { ReactNode } from "react";

export default function RutaProtegida({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();

  // Si no hay sesión, redirige al login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import RutaProtegida from "./auth/RutaProtegida";
import Layout from "./layout/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Drive from "./pages/Drive";
import Cursos from "./pages/Cursos";
import Trabajos from "./pages/Trabajos";
import Revision from "./pages/Revision";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<Login />} />

          {/* Rutas protegidas */}
          <Route
            path="/"
            element={
              <RutaProtegida>
                <Layout />
              </RutaProtegida>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="drive" element={<Drive />} />
            <Route path="cursos" element={<Cursos />} />
            <Route path="trabajos" element={<Trabajos />} />
            <Route path="trabajos/:id" element={<Revision />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
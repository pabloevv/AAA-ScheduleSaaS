import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { CargandoPagina } from "./components/EstadoCarga";
import { ProveedorMarca } from "./contextos/MarcaContexto";
import { ProveedorNotificaciones } from "./contextos/NotificacionesContexto";
import { ProveedorSesion } from "./contextos/SesionContexto";
import { LayoutAdministrador } from "./layouts/LayoutAdministrador";

const Dashboard = lazy(() => import("./paginas/admin/Dashboard").then((modulo) => ({ default: modulo.Dashboard })));
const Agenda = lazy(() => import("./paginas/admin/Agenda").then((modulo) => ({ default: modulo.Agenda })));
const Horarios = lazy(() => import("./paginas/admin/Horarios").then((modulo) => ({ default: modulo.Horarios })));
const ReservaPublica = lazy(() => import("./paginas/publico/ReservaPublica").then((modulo) => ({ default: modulo.ReservaPublica })));
const Acceso = lazy(() => import("./paginas/Acceso").then((modulo) => ({ default: modulo.Acceso })));
const PortalEmpleado = lazy(() => import("./paginas/empleado/PortalEmpleado").then((modulo) => ({ default: modulo.PortalEmpleado })));

export function App() {
  return (
    <ProveedorMarca>
      <ProveedorSesion>
        <ProveedorNotificaciones>
        <Suspense fallback={<CargandoPagina />}>
          <Routes>
            <Route element={<LayoutAdministrador />}>
              <Route path="/panel" element={<Dashboard />} />
              <Route path="/agenda" element={<Agenda />} />
              <Route path="/horarios" element={<Horarios />} />
            </Route>
            <Route path="/reservar" element={<ReservaPublica />} />
            <Route path="/acceso" element={<Acceso />} />
            <Route path="/mi-panel" element={<PortalEmpleado />} />
            <Route path="*" element={<Navigate to="/panel" replace />} />
          </Routes>
        </Suspense>
        </ProveedorNotificaciones>
      </ProveedorSesion>
    </ProveedorMarca>
  );
}

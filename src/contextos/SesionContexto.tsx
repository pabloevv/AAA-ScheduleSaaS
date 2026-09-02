import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Empleado, Sesion } from "../types";

interface EstadoSesion {
  sesion: Sesion | null;
  empleado: Empleado | null;
}

interface ValorSesion extends EstadoSesion {
  iniciar: (estado: EstadoSesion) => void;
  cerrar: () => void;
}

const LLAVE_SESION = "nebula:sesion";

const leerSesion = (): EstadoSesion => {
  try {
    const guardada = localStorage.getItem(LLAVE_SESION);
    if (!guardada) return { sesion: null, empleado: null };
    const estado = JSON.parse(guardada) as EstadoSesion;
    return estado.sesion?.token ? estado : { sesion: null, empleado: null };
  } catch {
    return { sesion: null, empleado: null };
  }
};

const ContextoSesion = createContext<ValorSesion>({
  sesion: null,
  empleado: null,
  iniciar: () => undefined,
  cerrar: () => undefined,
});

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoSesion>(leerSesion);

  const iniciar = (nuevoEstado: EstadoSesion) => {
    localStorage.setItem(LLAVE_SESION, JSON.stringify(nuevoEstado));
    setEstado(nuevoEstado);
  };
  const cerrar = () => {
    localStorage.removeItem(LLAVE_SESION);
    setEstado({ sesion: null, empleado: null });
  };

  const valor = useMemo(() => ({ ...estado, iniciar, cerrar }), [estado]);
  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export const useSesion = () => useContext(ContextoSesion);

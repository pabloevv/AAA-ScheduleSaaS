import { CheckCircle2, Info, X } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { cn } from "../lib/utilidades";

type TipoAviso = "exito" | "info" | "error";
interface Aviso { id: number; mensaje: string; tipo: TipoAviso }

const Contexto = createContext<(mensaje: string, tipo?: TipoAviso) => void>(() => undefined);

export function ProveedorNotificaciones({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const notificar = useCallback((mensaje: string, tipo: TipoAviso = "exito") => {
    const id = Date.now();
    setAvisos((actuales) => [...actuales, { id, mensaje, tipo }]);
    window.setTimeout(() => setAvisos((actuales) => actuales.filter((aviso) => aviso.id !== id)), 4500);
  }, []);

  return (
    <Contexto.Provider value={notificar}>
      {children}
      <div className="fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {avisos.map((aviso) => (
          <div
            key={aviso.id}
            className={cn(
              "flex animate-in slide-in-from-top-2 items-start gap-3 rounded-2xl border bg-white p-4 shadow-suave",
              aviso.tipo === "error" && "border-red-100",
            )}
          >
            {aviso.tipo === "error" ? (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
            )}
            <p className="flex-1 text-sm font-medium leading-relaxed text-slate-700">{aviso.mensaje}</p>
            <button onClick={() => setAvisos((actuales) => actuales.filter((item) => item.id !== aviso.id))}>
              <X className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        ))}
      </div>
    </Contexto.Provider>
  );
}

export const useNotificacion = () => useContext(Contexto);

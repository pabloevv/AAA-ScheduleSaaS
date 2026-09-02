import { Info } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EditorHorario } from "../../components/EditorHorario";
import { CargandoPagina, ErrorPagina } from "../../components/EstadoCarga";
import { Card } from "../../components/ui/card";
import { useNotificacion } from "../../contextos/NotificacionesContexto";
import { useCarga } from "../../hooks/useCarga";
import { useDispositivo } from "../../hooks/useDispositivo";
import { api } from "../../lib/api";
import { cn } from "../../lib/utilidades";
import type { HorarioEmpleado } from "../../types";

export function Horarios() {
  const cargar = useCallback(() => api.obtenerHorarios(), []);
  const { datos, cargando, error, recargar } = useCarga(cargar);
  const [empleadoId, setEmpleadoId] = useState("");
  const [borrador, setBorrador] = useState<HorarioEmpleado | null>(null);
  const [guardando, setGuardando] = useState(false);
  const notificar = useNotificacion();
  const { esMovil } = useDispositivo();

  useEffect(() => {
    if (datos && !empleadoId) setEmpleadoId(datos.empleados[0]?.id ?? "");
  }, [datos, empleadoId]);

  useEffect(() => {
    const horario = datos?.horarios.find((elemento) => elemento.empleadoId === empleadoId);
    setBorrador(horario ? structuredClone(horario) : null);
  }, [datos, empleadoId]);

  if (cargando) return <CargandoPagina texto="Leyendo los horarios…" />;
  if (error || !datos) return <ErrorPagina mensaje={error} reintentar={recargar} />;

  const guardar = async () => {
    if (!borrador) return;
    setGuardando(true);
    try {
      await api.guardarHorario(borrador);
      notificar("Horario actualizado. La disponibilidad pública ya refleja el cambio.");
      await recargar();
    } catch (problema) {
      notificar(problema instanceof Error ? problema.message : "No pudimos guardar el horario.", "error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="animate-entrada space-y-5">
      <div className={cn("grid", esMovil ? "gap-3" : "gap-5 xl:grid-cols-[270px_1fr]")}>
        <Card className={cn("h-fit p-3", esMovil && "rounded-[1.6rem]")}>
          <p className="px-3 pb-3 pt-2 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Seleccionar empleado</p>
          <div className={cn(esMovil ? "grid grid-cols-3 gap-2" : "space-y-1")}>
            {datos.empleados.map((empleado) => (
              <button
                key={empleado.id}
                onClick={() => setEmpleadoId(empleado.id)}
                className={cn("min-w-0 rounded-2xl text-left transition", esMovil ? "flex flex-col items-center gap-2 px-1 py-3 text-center" : "flex w-full items-center gap-3 p-3", empleadoId === empleado.id ? "bg-primario/10" : "hover:bg-slate-50")}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white" style={{ backgroundColor: empleado.color }}>{empleado.iniciales}</div>
                <div className="min-w-0 max-w-full">
                  <p className={cn("truncate text-sm font-bold", empleadoId === empleado.id && "text-primario")}>{esMovil ? empleado.nombre.split(" ")[0] : empleado.nombre}</p>
                  <p className={cn("truncate text-[10px] text-muted-foreground", esMovil && "hidden")}>{empleado.cargo}</p>
                </div>
              </button>
            ))}
          </div>
          <div className={cn("mt-4 rounded-2xl bg-slate-50 p-4", esMovil && "hidden")}>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700"><Info className="h-4 w-4 text-primario" /> Disponibilidad real</div>
            <p className="text-[11px] leading-relaxed text-slate-500">Las pausas y horas fuera de jornada nunca se ofrecen al cliente.</p>
          </div>
        </Card>

        {borrador && <EditorHorario horario={borrador} alCambiar={setBorrador} alGuardar={guardar} guardando={guardando} />}
      </div>
    </div>
  );
}

import { addDays, addHours, format, getDay, isSameDay, parse, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarDays, Clock3, Filter, Phone, Plus, UserRound } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Calendar, dateFnsLocalizer, type Event, type View } from "react-big-calendar";
import { CargandoPagina, ErrorPagina } from "../../components/EstadoCarga";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { useCarga } from "../../hooks/useCarga";
import { useDispositivo } from "../../hooks/useDispositivo";
import { api } from "../../lib/api";
import { formatearTelefonoGuardado } from "../../lib/telefono";
import { cn, formatoFechaCompleta, formatoHora, formatoMoneda } from "../../lib/utilidades";
import type { Cita } from "../../types";

const localizador = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (fecha: Date) => startOfWeek(fecha, { weekStartsOn: 1 }),
  getDay,
  locales: { es },
});

interface EventoCita extends Event { cita: Cita }

const varianteEstado = {
  CONFIRMADA: "normal",
  PENDIENTE: "alerta",
  COMPLETADA: "exito",
  CANCELADA: "peligro",
} as const;

export function Agenda() {
  const cargar = useCallback(() => api.obtenerResumen(), []);
  const { datos, cargando, error, recargar } = useCarga(cargar);
  const [empleadoActivo, setEmpleadoActivo] = useState("todos");
  const [vista, setVista] = useState<View>("week");
  const [fecha, setFecha] = useState(new Date());
  const [seleccionada, setSeleccionada] = useState<Cita | null>(null);
  const { esMovil } = useDispositivo();

  useEffect(() => {
    if (esMovil) setVista("day");
  }, [esMovil]);

  const eventos = useMemo<EventoCita[]>(
    () =>
      (datos?.citas ?? [])
        .filter((cita) => cita.estado !== "CANCELADA" && (empleadoActivo === "todos" || cita.empleadoId === empleadoActivo))
        .map((cita) => ({
          title: `${cita.cliente.nombre} · ${cita.servicio.nombre}`,
          start: new Date(cita.inicio),
          end: new Date(cita.fin),
          cita,
        })),
    [datos, empleadoActivo],
  );

  if (cargando) return <CargandoPagina texto="Abriendo la agenda…" />;
  if (error || !datos) return <ErrorPagina mensaje={error} reintentar={recargar} />;

  const diasMovil = Array.from({ length: 5 }, (_, indice) => addDays(new Date(), indice));
  const eventosDia = eventos
    .filter((evento) => evento.start && isSameDay(evento.start, fecha))
    .sort((a, b) => a.start!.getTime() - b.start!.getTime());

  return (
    <div className="animate-entrada space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="mr-1 h-4 w-4 shrink-0 text-slate-400" />
          <button
            onClick={() => setEmpleadoActivo("todos")}
            className={cn("shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition", empleadoActivo === "todos" ? "bg-slate-900 text-white" : "border bg-white text-slate-500")}
          >
            Todo el equipo
          </button>
          {datos.empleados.map((empleado) => (
            <button
              key={empleado.id}
              onClick={() => setEmpleadoActivo(empleado.id)}
              className={cn("flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition", empleadoActivo === empleado.id ? "bg-slate-900 text-white" : "border bg-white text-slate-500")}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: empleado.color }} />
              {empleado.nombre.split(" ")[0]}
            </button>
          ))}
        </div>
        <Button asChild>
          <a href="/reservar"><Plus className="h-4 w-4" /> Nueva cita</a>
        </Button>
      </div>

      <Card className={cn("overflow-hidden", esMovil ? "rounded-[1.6rem] p-3" : "p-6")}>
        <div className="mb-5 flex items-center gap-5 rounded-2xl bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-primario" /> Confirmada
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Pendiente
          </div>
          <span className="ml-auto hidden text-[11px] text-slate-400 sm:block">Haz clic en una cita para ver los detalles</span>
        </div>
        {esMovil ? (
          <div>
            <div className="mb-5 grid grid-cols-5 gap-1.5">
              {diasMovil.map((dia) => (
                <button
                  key={dia.toISOString()}
                  onClick={() => setFecha(dia)}
                  className={cn("flex min-h-[62px] flex-col items-center justify-center rounded-2xl text-[9px] font-bold uppercase transition", isSameDay(dia, fecha) ? "bg-slate-950 text-white shadow-movil" : "bg-slate-50 text-slate-400")}
                >
                  <span>{format(dia, "EEE", { locale: es })}</span>
                  <span className="mt-1 font-display text-lg font-extrabold leading-none">{format(dia, "d")}</span>
                </button>
              ))}
            </div>
            <div className="relative space-y-2 before:absolute before:bottom-5 before:left-[26px] before:top-5 before:w-px before:bg-slate-100">
              {eventosDia.length === 0 && (
                <div className="relative rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center">
                  <CalendarDays className="mx-auto h-6 w-6 text-slate-300" />
                  <p className="mt-3 text-sm font-bold text-slate-600">Día despejado</p>
                  <p className="mt-1 text-[11px] text-slate-400">No hay citas para este filtro.</p>
                </div>
              )}
              {eventosDia.map((evento) => (
                <button
                  key={evento.cita.id}
                  onClick={() => setSeleccionada(evento.cita)}
                  className="relative flex min-h-[82px] w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 text-left shadow-[0_8px_24px_rgba(30,33,55,.04)] transition active:scale-[.99]"
                >
                  <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[10px] font-extrabold text-white" style={{ backgroundColor: evento.cita.empleado.color }}>
                    {evento.cita.empleado.iniciales}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><p className="truncate text-xs font-extrabold">{evento.cita.cliente.nombre}</p><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: evento.cita.servicio.color }} /></div>
                    <p className="mt-1 truncate text-[10px] text-slate-400">{evento.cita.servicio.nombre} · {evento.cita.empleado.nombre.split(" ")[0]}</p>
                  </div>
                  <div className="text-right"><p className="text-xs font-extrabold text-slate-700">{formatoHora.format(evento.start!)}</p><p className="mt-1 text-[9px] text-slate-400">{evento.cita.servicio.duracionMinutos} min</p></div>
                </button>
              ))}
            </div>
          </div>
        ) : <div className="overflow-x-auto barra-desplazamiento">
        <div className="h-[660px] min-w-[700px] overflow-hidden">
          <Calendar
            localizer={localizador}
            culture="es"
            events={eventos}
            date={fecha}
            onNavigate={setFecha}
            view={vista}
            onView={setVista}
            views={["week", "day"]}
            step={30}
            timeslots={2}
            min={addHours(new Date(1970, 0, 1), 8)}
            max={addHours(new Date(1970, 0, 1), 19)}
            onSelectEvent={(evento) => setSeleccionada(evento.cita)}
            messages={{
              today: "Hoy",
              previous: "Anterior",
              next: "Siguiente",
              week: "Semana",
              day: "Día",
              noEventsInRange: "No hay citas en este rango.",
            }}
            formats={{
              dayFormat: (valor) => format(valor, "EEE d", { locale: es }),
              timeGutterFormat: (valor) => format(valor, "h:mm a", { locale: es }),
            }}
            eventPropGetter={(evento) => ({
              style: {
                backgroundColor: evento.cita.estado === "PENDIENTE" ? "#F2B84B" : evento.cita.empleado.color,
                color: "white",
              },
            })}
          />
        </div>
        </div>}
      </Card>

      <Dialog open={Boolean(seleccionada)} onOpenChange={(abierto) => !abierto && setSeleccionada(null)}>
        <DialogContent>
          {seleccionada && (
            <>
              <DialogHeader>
                <div className="mb-3 flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: seleccionada.empleado.color }} />
                  <Badge variante={varianteEstado[seleccionada.estado]}>{seleccionada.estado.toLowerCase()}</Badge>
                </div>
                <DialogTitle>{seleccionada.servicio.nombre}</DialogTitle>
                <DialogDescription>{formatoFechaCompleta.format(new Date(seleccionada.inicio))}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                  <Clock3 className="h-5 w-5 text-primario" />
                  <div><p className="text-xs text-slate-400">Horario</p><p className="text-sm font-bold">{formatoHora.format(new Date(seleccionada.inicio))} – {formatoHora.format(new Date(seleccionada.fin))}</p></div>
                  <p className="ml-auto font-display text-sm font-bold">{formatoMoneda.format(seleccionada.servicio.precio)}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border p-4">
                    <UserRound className="mb-2 h-4 w-4 text-slate-400" />
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">Cliente</p>
                    <p className="mt-1 text-sm font-bold">{seleccionada.cliente.nombre}</p>
                  </div>
                  <div className="rounded-2xl border p-4">
                    <CalendarDays className="mb-2 h-4 w-4 text-slate-400" />
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">Profesional</p>
                    <p className="mt-1 text-sm font-bold">{seleccionada.empleado.nombre}</p>
                  </div>
                </div>
                <a href={`tel:${seleccionada.cliente.telefono}`} className="flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
                  <Phone className="h-4 w-4" /> {formatearTelefonoGuardado(seleccionada.cliente.telefono)}
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

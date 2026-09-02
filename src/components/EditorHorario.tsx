import { CalendarClock, Clock3, Plus, Save, Trash2 } from "lucide-react";
import { useDispositivo } from "../hooks/useDispositivo";
import { cn } from "../lib/utilidades";
import type { HorarioEmpleado } from "../types";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Switch } from "./ui/switch";

const nombresDias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

interface PropiedadesEditorHorario {
  horario: HorarioEmpleado;
  alCambiar: (horario: HorarioEmpleado) => void;
  alGuardar: () => void;
  guardando: boolean;
  titulo?: string;
  descripcion?: string;
}

export function EditorHorario({
  horario,
  alCambiar,
  alGuardar,
  guardando,
  titulo = "Semana habitual",
  descripcion = "Zona horaria: America/Costa_Rica",
}: PropiedadesEditorHorario) {
  const { esMovil } = useDispositivo();

  const cambiarDia = (diaSemana: number, cambios: Partial<HorarioEmpleado["dias"][number]>) => {
    alCambiar({
      ...horario,
      dias: horario.dias.map((dia) => dia.diaSemana === diaSemana ? { ...dia, ...cambios } : dia),
    });
  };

  const cambiarHora = (diaSemana: number, tipo: "jornadas" | "pausas", campo: "inicio" | "fin", valor: string) => {
    const dia = horario.dias.find((elemento) => elemento.diaSemana === diaSemana);
    if (!dia) return;
    const intervalos = dia[tipo].length ? dia[tipo] : [{ inicio: "13:00", fin: "14:00" }];
    cambiarDia(diaSemana, {
      [tipo]: intervalos.map((intervalo, indice) => indice === 0 ? { ...intervalo, [campo]: valor } : intervalo),
    });
  };

  if (esMovil) {
    return (
      <div className="min-w-0 space-y-3">
        <Card className="overflow-hidden rounded-[1.6rem]">
          <CardHeader className="p-5">
            <CardTitle className="text-base">{titulo}</CardTitle>
            <p className="text-[11px] text-muted-foreground">{descripcion}</p>
          </CardHeader>
        </Card>

        <div className="min-w-0 space-y-2.5">
          {horario.dias.map((dia) => {
            const jornada = dia.jornadas[0] ?? { inicio: "09:00", fin: "17:00" };
            const pausa = dia.pausas[0];
            const nombreDia = nombresDias[dia.diaSemana];
            return (
              <Card key={dia.diaSemana} className={cn("min-w-0 overflow-hidden rounded-[1.45rem] p-4", !dia.activo && "bg-slate-50/85 shadow-none")}>
                <div className="flex min-w-0 items-center gap-3">
                  <Switch
                    checked={dia.activo}
                    onCheckedChange={(activo) => cambiarDia(dia.diaSemana, {
                      activo,
                      jornadas: activo && !dia.jornadas.length ? [{ inicio: "09:00", fin: "17:00" }] : dia.jornadas,
                    })}
                  />
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-sm font-extrabold", !dia.activo && "text-slate-400")}>{nombreDia}</p>
                    <p className="text-[10px] text-slate-400">{dia.activo ? "Día de trabajo" : "Día libre"}</p>
                  </div>
                  {dia.activo && <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-600">Activo</span>}
                </div>

                {dia.activo ? (
                  <div className="mt-4 min-w-0 space-y-3">
                    <div className="min-w-0 rounded-2xl bg-slate-50 p-3">
                      <div className="mb-2 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.12em] text-slate-500">
                        <Clock3 className="h-3.5 w-3.5 text-primario" /> Jornada
                      </div>
                      <div className="grid min-w-0 gap-2">
                        <label className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)] items-center gap-2"><span className="text-[9px] font-bold uppercase text-slate-400">Desde</span><Input aria-label={`Inicio ${nombreDia}`} type="time" value={jornada.inicio} onChange={(evento) => cambiarHora(dia.diaSemana, "jornadas", "inicio", evento.target.value)} className="w-0 min-w-0 max-w-full px-3 text-[13px] font-semibold" style={{ inlineSize: "100%", minInlineSize: 0 }} /></label>
                        <label className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)] items-center gap-2"><span className="text-[9px] font-bold uppercase text-slate-400">Hasta</span><Input aria-label={`Fin ${nombreDia}`} type="time" value={jornada.fin} onChange={(evento) => cambiarHora(dia.diaSemana, "jornadas", "fin", evento.target.value)} className="w-0 min-w-0 max-w-full px-3 text-[13px] font-semibold" style={{ inlineSize: "100%", minInlineSize: 0 }} /></label>
                      </div>
                    </div>

                    {pausa ? (
                      <div className="min-w-0 rounded-2xl border border-dashed border-amber-200 bg-amber-50/65 p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-[10px] font-extrabold uppercase tracking-[.12em] text-amber-700">Pausa</span>
                          <button aria-label={`Eliminar pausa del ${nombreDia}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-amber-600 hover:bg-amber-100" onClick={() => cambiarDia(dia.diaSemana, { pausas: [] })}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid min-w-0 gap-2">
                          <label className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)] items-center gap-2"><span className="text-[9px] font-bold uppercase text-amber-600">Desde</span><Input aria-label={`Inicio pausa ${nombreDia}`} type="time" value={pausa.inicio} onChange={(evento) => cambiarHora(dia.diaSemana, "pausas", "inicio", evento.target.value)} className="w-0 min-w-0 max-w-full border-amber-100 px-3 text-[13px] font-semibold" style={{ inlineSize: "100%", minInlineSize: 0 }} /></label>
                          <label className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)] items-center gap-2"><span className="text-[9px] font-bold uppercase text-amber-600">Hasta</span><Input aria-label={`Fin pausa ${nombreDia}`} type="time" value={pausa.fin} onChange={(evento) => cambiarHora(dia.diaSemana, "pausas", "fin", evento.target.value)} className="w-0 min-w-0 max-w-full border-amber-100 px-3 text-[13px] font-semibold" style={{ inlineSize: "100%", minInlineSize: 0 }} /></label>
                        </div>
                      </div>
                    ) : (
                      <Button variante="contorno" className="w-full border-dashed text-xs" onClick={() => cambiarDia(dia.diaSemana, { pausas: [{ inicio: "13:00", fin: "14:00" }] })}>
                        <Plus className="h-3.5 w-3.5" /> Añadir pausa
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5 text-[10px] font-medium text-slate-400">
                    <CalendarClock className="h-3.5 w-3.5" /> No se ofrecerán espacios este día.
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <div className="sticky bottom-[calc(5.9rem+env(safe-area-inset-bottom))] z-10 rounded-2xl bg-white/90 p-2 shadow-suave backdrop-blur-xl">
          <Button onClick={alGuardar} disabled={guardando} className="w-full">
            <Save className="h-4 w-4" /> {guardando ? "Guardando…" : "Guardar mi horario"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-slate-100">
        <div>
          <CardTitle>{titulo}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{descripcion}</p>
        </div>
        <Button onClick={alGuardar} disabled={guardando}>
          <Save className="h-4 w-4" /> {guardando ? "Guardando…" : "Guardar cambios"}
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {horario.dias.map((dia) => {
          const jornada = dia.jornadas[0] ?? { inicio: "09:00", fin: "17:00" };
          const pausa = dia.pausas[0];
          const nombreDia = nombresDias[dia.diaSemana];
          return (
            <div key={dia.diaSemana} className={cn("grid gap-4 border-b border-slate-100 px-5 py-5 last:border-0 lg:grid-cols-[150px_1fr]", !dia.activo && "bg-slate-50/50")}>
              <div className="flex items-center gap-3">
                <Switch checked={dia.activo} onCheckedChange={(activo) => cambiarDia(dia.diaSemana, { activo, jornadas: activo && !dia.jornadas.length ? [{ inicio: "09:00", fin: "17:00" }] : dia.jornadas })} />
                <div><p className={cn("text-sm font-bold", !dia.activo && "text-slate-400")}>{nombreDia}</p><p className="text-[10px] text-slate-400">{dia.activo ? "Disponible" : "Día libre"}</p></div>
              </div>
              {dia.activo ? (
                <div className="flex flex-col gap-3 2xl:flex-row 2xl:items-center">
                  <div className="flex min-w-0 items-center gap-2 rounded-xl bg-slate-50 p-1.5">
                    <Clock3 className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
                    <Input aria-label={`Inicio ${nombreDia}`} type="time" value={jornada.inicio} onChange={(evento) => cambiarHora(dia.diaSemana, "jornadas", "inicio", evento.target.value)} className="h-9 min-w-0 max-w-[120px] border-0 bg-white" />
                    <span className="text-xs text-slate-400">a</span>
                    <Input aria-label={`Fin ${nombreDia}`} type="time" value={jornada.fin} onChange={(evento) => cambiarHora(dia.diaSemana, "jornadas", "fin", evento.target.value)} className="h-9 min-w-0 max-w-[120px] border-0 bg-white" />
                  </div>
                  {pausa ? (
                    <div className="flex min-w-0 items-center gap-2 rounded-xl border border-dashed border-amber-200 bg-amber-50/60 p-1.5">
                      <span className="ml-2 text-[10px] font-bold uppercase text-amber-700">Pausa</span>
                      <Input aria-label={`Inicio pausa ${nombreDia}`} type="time" value={pausa.inicio} onChange={(evento) => cambiarHora(dia.diaSemana, "pausas", "inicio", evento.target.value)} className="h-9 min-w-0 max-w-[112px] border-0 bg-white" />
                      <span className="text-xs text-amber-500">a</span>
                      <Input aria-label={`Fin pausa ${nombreDia}`} type="time" value={pausa.fin} onChange={(evento) => cambiarHora(dia.diaSemana, "pausas", "fin", evento.target.value)} className="h-9 min-w-0 max-w-[112px] border-0 bg-white" />
                      <button aria-label={`Eliminar pausa del ${nombreDia}`} className="mr-1 rounded-lg p-2 text-amber-500 hover:bg-amber-100" onClick={() => cambiarDia(dia.diaSemana, { pausas: [] })}><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ) : (
                    <Button variante="fantasma" tamano="pequeno" onClick={() => cambiarDia(dia.diaSemana, { pausas: [{ inicio: "13:00", fin: "14:00" }] })}><Plus className="h-3.5 w-3.5" /> Añadir pausa</Button>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-medium text-slate-400"><CalendarClock className="h-4 w-4" /> No se generarán espacios para reservar.</div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

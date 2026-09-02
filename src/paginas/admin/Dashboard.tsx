import {
  ArrowUpRight,
  CalendarCheck2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Sparkles,
  Star,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import { useCallback } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { CargandoPagina, ErrorPagina } from "../../components/EstadoCarga";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { useCarga } from "../../hooks/useCarga";
import { useDispositivo } from "../../hooks/useDispositivo";
import { api } from "../../lib/api";
import { cn, formatoMoneda } from "../../lib/utilidades";
import type { EstadoCita } from "../../types";

const estadoCita: Record<EstadoCita, { texto: string; variante: "normal" | "exito" | "alerta" | "peligro" | "neutro" }> = {
  PENDIENTE: { texto: "Pendiente", variante: "alerta" },
  CONFIRMADA: { texto: "Confirmada", variante: "normal" },
  COMPLETADA: { texto: "Completada", variante: "exito" },
  CANCELADA: { texto: "Cancelada", variante: "peligro" },
};

export function Dashboard() {
  const cargar = useCallback(() => api.obtenerResumen(), []);
  const { datos, cargando, error, recargar } = useCarga(cargar);
  const { esMovil } = useDispositivo();

  if (cargando) return <CargandoPagina texto="Calculando tus métricas…" />;
  if (error || !datos) return <ErrorPagina mensaje={error} reintentar={recargar} />;

  const { metricas, citas } = datos;
  const proximasCitas = citas
    .filter((cita) => ["PENDIENTE", "CONFIRMADA"].includes(cita.estado) && new Date(cita.inicio) >= new Date())
    .sort((a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime())
    .slice(0, 5);
  const etiquetas = ["D", "L", "M", "M", "J", "V", "S"];
  const actividad = metricas.actividadSemanal.map((dato, indice) => ({ ...dato, dia: etiquetas[new Date(dato.fecha).getDay()], orden: indice }));
  const maximoServicios = Math.max(...metricas.serviciosPopulares.map((servicio) => servicio.reservas ?? 0), 1);

  const indicadores = [
    {
      etiqueta: "Clientes hoy",
      valor: metricas.volumen.dia,
      ayuda: `${metricas.volumen.semana} esta semana`,
      icono: UserRoundCheck,
      color: "bg-violet-50 text-violet-600",
    },
    {
      etiqueta: "Citas próximas",
      valor: metricas.proximas,
      ayuda: "Agenda confirmada",
      icono: CalendarCheck2,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      etiqueta: "Clientes del mes",
      valor: metricas.volumen.mes,
      ayuda: "+12% vs. mes anterior",
      icono: UsersRound,
      color: "bg-amber-50 text-amber-600",
    },
    {
      etiqueta: "Ingreso estimado",
      valor: formatoMoneda.format(metricas.ingresosMes),
      ayuda: "Solo citas completadas",
      icono: CircleDollarSign,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="animate-entrada space-y-5">
      {esMovil && (
        <section className="relative overflow-hidden rounded-[1.7rem] bg-slate-950 px-5 py-5 text-white shadow-movil">
          <div className="absolute -right-10 -top-12 h-32 w-32 rounded-full bg-primario/40 blur-3xl" />
          <p className="relative text-[10px] font-bold uppercase tracking-[.18em] text-white/45">Pulso de hoy</p>
          <div className="relative mt-2 flex items-end justify-between gap-4">
            <div><p className="font-display text-[22px] font-extrabold tracking-[-.04em]">Tu agenda está al día</p><p className="mt-1 text-[11px] text-white/50">{metricas.proximas} citas próximas por atender</p></div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10"><Sparkles className="h-5 w-5 text-amber-300" /></div>
          </div>
        </section>
      )}

      <section className={cn("grid", esMovil ? "grid-cols-2 gap-2.5" : "gap-4 sm:grid-cols-2 xl:grid-cols-4")}>
        {indicadores.map(({ etiqueta, valor, ayuda, icono: Icono, color }) => (
          <Card key={etiqueta} className={cn("group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-suave", esMovil ? "rounded-[1.4rem] p-4" : "p-5")}>
            <div className="flex items-start justify-between">
              <div>
                <p className={cn("font-semibold text-muted-foreground", esMovil ? "text-[10px]" : "text-xs")}>{etiqueta}</p>
                <p className={cn("mt-2 font-display font-extrabold tracking-[-.04em] text-slate-950", esMovil ? "text-[20px]" : "text-[27px]")}>{valor}</p>
              </div>
              <div className={cn("flex items-center justify-center rounded-2xl", esMovil ? "h-8 w-8" : "h-11 w-11", color)}>
                <Icono className={cn(esMovil ? "h-4 w-4" : "h-5 w-5")} />
              </div>
            </div>
            <div className={cn("flex items-center gap-1.5 font-medium text-slate-400", esMovil ? "mt-3 text-[9px]" : "mt-4 text-[11px]")}>
              {etiqueta === "Clientes del mes" && <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />}
              <span className={etiqueta === "Clientes del mes" ? "text-emerald-600" : ""}>{ayuda}</span>
            </div>
          </Card>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
        <Card className={cn(esMovil ? "min-h-[270px] rounded-[1.6rem]" : "min-h-[340px]")}>
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-0">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Rendimiento</p>
              <CardTitle className="mt-1">Clientes atendidos</CardTitle>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-500">Últimos 7 días</div>
          </CardHeader>
          <CardContent className={cn(esMovil ? "h-[190px] px-4 pt-4" : "h-[265px] pt-6")}>
            {esMovil ? (
              <div className="flex h-full items-end justify-between gap-2 border-b border-slate-100 pb-6 pt-2">
                {actividad.map((dato) => {
                  const maximo = Math.max(...actividad.map((elemento) => elemento.cantidad), 1);
                  return (
                    <div key={dato.orden} className="relative flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className="text-[9px] font-bold text-slate-400">{dato.cantidad}</span>
                      <div className="w-full max-w-7 rounded-t-lg bg-gradient-to-t from-primario to-violet-400" style={{ height: `${Math.max(8, (dato.cantidad / maximo) * 90)}%` }} />
                      <span className="absolute translate-y-5 text-[9px] font-bold text-slate-400">{dato.dia}</span>
                    </div>
                  );
                })}
              </div>
            ) : <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={actividad} margin={{ top: 10, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActividad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primario))" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="hsl(var(--primario))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#EEF0F5" />
                <XAxis dataKey="dia" axisLine={false} tickLine={false} tick={{ fill: "#9CA0B4", fontSize: 11, fontWeight: 600 }} dy={10} />
                <Tooltip
                  cursor={{ stroke: "hsl(var(--primario))", strokeDasharray: "3 3" }}
                  contentStyle={{ border: 0, borderRadius: 14, boxShadow: "0 10px 30px rgba(30,30,70,.12)", fontSize: 12 }}
                  formatter={(valor) => [`${String(valor)} clientes`, "Atendidos"]}
                  labelFormatter={(etiqueta) => `Día ${etiqueta}`}
                />
                <Area type="monotone" dataKey="cantidad" stroke="hsl(var(--primario))" strokeWidth={3} fill="url(#colorActividad)" activeDot={{ r: 5, strokeWidth: 3, fill: "white" }} />
              </AreaChart>
            </ResponsiveContainer>}
          </CardContent>
        </Card>

        <Card className="overflow-hidden bg-slate-950 text-white">
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
            <div>
              <p className="text-xs font-semibold text-white/45">Equipo</p>
              <CardTitle className="mt-1 text-white">Mejor desempeño</CardTitle>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
              <Sparkles className="h-4 w-4 text-amber-300" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {metricas.ranking.map((empleado, indice) => (
                <div key={empleado.id} className="flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-white/5">
                  <span className="w-4 text-center text-xs font-extrabold text-white/35">{indice + 1}</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-extrabold text-white" style={{ backgroundColor: empleado.color }}>
                    {empleado.iniciales}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{empleado.nombre}</p>
                    <p className="text-[10px] text-white/40">{empleado.completadas} servicios completados</p>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs font-bold">
                    <Star className="h-3 w-3 fill-amber-300 text-amber-300" /> {empleado.calificacion || "—"}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl bg-white/5 px-4 py-3 text-[11px] leading-relaxed text-white/55">
              El ranking combina servicios completados y la calificación promedio verificada.
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">En camino</p>
              <CardTitle className="mt-1">Próximas citas</CardTitle>
            </div>
            <Button variante="fantasma" tamano="pequeno" asChild>
              <a href="/agenda">Ver agenda <ChevronRight className="h-3.5 w-3.5" /></a>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-slate-100">
              {proximasCitas.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No hay citas próximas.</p>}
              {proximasCitas.map((cita) => {
                const estado = estadoCita[cita.estado];
                return (
                  <div key={cita.id} className="flex items-center gap-3 py-3.5 sm:gap-4">
                    <div className="flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-slate-50">
                      <Clock3 className="mb-0.5 h-3.5 w-3.5 text-primario" />
                      <span className="text-[9px] font-extrabold text-slate-700">{new Intl.DateTimeFormat("es-CR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Costa_Rica" }).format(new Date(cita.inicio))}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{cita.cliente.nombre}</p>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{cita.servicio.nombre} · {cita.empleado.nombre.split(" ")[0]}</p>
                    </div>
                    <Badge variante={estado.variante} className="hidden sm:inline-flex">{estado.texto}</Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <p className="text-xs font-semibold text-muted-foreground">Preferencias</p>
            <CardTitle className="mt-1">Servicios más solicitados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {metricas.serviciosPopulares.map((servicio) => (
              <div key={servicio.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: servicio.color }} />
                    <span className="truncate text-xs font-bold text-slate-700">{servicio.nombre}</span>
                  </div>
                  <span className="text-[11px] font-bold text-muted-foreground">{servicio.reservas} reservas</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full transition-all" style={{ backgroundColor: servicio.color, width: `${((servicio.reservas ?? 0) / maximoServicios) * 100}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

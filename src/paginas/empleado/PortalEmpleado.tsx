import { Bell, CalendarCheck2, CalendarDays, CheckCircle2, Clock3, Home, LogOut, Menu, Star, UserRound, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { EditorHorario } from "../../components/EditorHorario";
import { CargandoPagina, ErrorPagina } from "../../components/EstadoCarga";
import { Marca } from "../../components/Marca";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { useNotificacion } from "../../contextos/NotificacionesContexto";
import { useSesion } from "../../contextos/SesionContexto";
import { useCarga } from "../../hooks/useCarga";
import { useDispositivo } from "../../hooks/useDispositivo";
import { api } from "../../lib/api";
import { cn } from "../../lib/utilidades";
import type { EstadoCita, HorarioEmpleado } from "../../types";

type SeccionEmpleado = "inicio" | "citas" | "horario";

const secciones = [
  { id: "inicio" as const, etiqueta: "Inicio", icono: Home },
  { id: "citas" as const, etiqueta: "Mis citas", icono: CalendarDays },
  { id: "horario" as const, etiqueta: "Mi horario", icono: Clock3 },
];

const estados: Record<EstadoCita, { texto: string; variante: "normal" | "exito" | "alerta" | "peligro" | "neutro" }> = {
  PENDIENTE: { texto: "Pendiente", variante: "alerta" },
  CONFIRMADA: { texto: "Confirmada", variante: "normal" },
  COMPLETADA: { texto: "Completada", variante: "exito" },
  CANCELADA: { texto: "Cancelada", variante: "peligro" },
};

const formatearFecha = (fecha: string, completo = false) => new Intl.DateTimeFormat("es-CR", {
  weekday: completo ? "long" : undefined,
  day: "numeric",
  month: completo ? "long" : "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Costa_Rica",
}).format(new Date(fecha));

export function PortalEmpleado() {
  const { sesion, empleado: empleadoSesion, cerrar } = useSesion();
  const token = sesion?.rol === "EMPLEADO" ? sesion.token : "";
  const cargar = useCallback(() => token ? api.obtenerResumenEmpleado(token) : Promise.reject(new Error("Se requiere una cuenta de empleado.")), [token]);
  const { datos, setDatos, cargando, error, recargar } = useCarga(cargar);
  const [seccion, setSeccion] = useState<SeccionEmpleado>("inicio");
  const [menu, setMenu] = useState(false);
  const [avisos, setAvisos] = useState(false);
  const [horario, setHorario] = useState<HorarioEmpleado | null>(null);
  const [guardando, setGuardando] = useState(false);
  const { esMovil, esEscritorio } = useDispositivo();
  const notificar = useNotificacion();
  const navegar = useNavigate();

  useEffect(() => {
    if (datos?.horario) setHorario(structuredClone(datos.horario));
  }, [datos?.horario]);

  useEffect(() => {
    if (!token) return;
    const actualizarSilenciosamente = () => {
      void api.obtenerResumenEmpleado(token).then(setDatos).catch(() => undefined);
    };
    const temporizador = window.setInterval(actualizarSilenciosamente, 20_000);
    window.addEventListener("focus", actualizarSilenciosamente);
    return () => {
      window.clearInterval(temporizador);
      window.removeEventListener("focus", actualizarSilenciosamente);
    };
  }, [setDatos, token]);

  const proximas = useMemo(() => datos?.citas.filter((cita) => ["PENDIENTE", "CONFIRMADA"].includes(cita.estado) && new Date(cita.inicio) >= new Date()) ?? [], [datos?.citas]);

  if (!sesion || sesion.rol !== "EMPLEADO" || !empleadoSesion) return <Navigate to="/acceso" replace />;
  if (cargando) return <CargandoPagina texto="Preparando tu agenda…" />;
  if (error || !datos) return <ErrorPagina mensaje={error} reintentar={recargar} />;

  const guardarHorario = async () => {
    if (!horario) return;
    setGuardando(true);
    try {
      const actualizado = await api.guardarHorarioEmpleado(sesion.token, horario);
      setHorario(actualizado);
      setDatos({ ...datos, horario: actualizado });
      notificar("Tu horario se actualizó y ya afecta la disponibilidad pública.");
    } catch (problema) {
      notificar(problema instanceof Error ? problema.message : "No pudimos guardar tu horario.", "error");
    } finally {
      setGuardando(false);
    }
  };

  const contenidoInicio = (
    <div className="animate-entrada space-y-4">
      <section className="relative overflow-hidden rounded-[1.8rem] bg-slate-950 p-5 text-white shadow-movil sm:p-7">
        <div className="absolute -right-8 -top-16 h-44 w-44 rounded-full bg-primario/45 blur-3xl" />
        <div className="relative flex items-start justify-between gap-4">
          <div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-white/45">Tu jornada</p><h1 className="mt-2 font-display text-2xl font-extrabold tracking-[-.04em]">Hola, {datos.empleado.nombre.split(" ")[0]}</h1><p className="mt-1 text-[11px] text-white/50">Estas son únicamente tus citas asignadas.</p></div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold text-white" style={{ backgroundColor: datos.empleado.color }}>{datos.empleado.iniciales}</div>
        </div>
        <button onClick={() => setSeccion("citas")} className="relative mt-6 flex w-full items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-left"><span><span className="block text-[10px] text-white/45">Próxima cita</span><span className="mt-0.5 block text-xs font-bold">{proximas[0] ? `${formatearFecha(proximas[0].inicio)} · ${proximas[0].cliente.nombre}` : "No tienes citas próximas"}</span></span><CalendarCheck2 className="h-5 w-5 text-violet-300" /></button>
      </section>

      <section className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { etiqueta: "Citas hoy", valor: datos.metricas.hoy, icono: CalendarCheck2, clase: "bg-violet-50 text-violet-600" },
          { etiqueta: "Próximas", valor: datos.metricas.proximas, icono: Clock3, clase: "bg-cyan-50 text-cyan-600" },
          { etiqueta: "Atendidas este mes", valor: datos.metricas.completadasMes, icono: CheckCircle2, clase: "bg-emerald-50 text-emerald-600" },
          { etiqueta: "Calificación", valor: datos.metricas.calificacionPromedio || "—", icono: Star, clase: "bg-amber-50 text-amber-600" },
        ].map(({ etiqueta, valor, icono: Icono, clase }) => (
          <Card key={etiqueta} className="min-w-0 rounded-[1.4rem] p-4"><div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", clase)}><Icono className="h-4 w-4" /></div><p className="mt-4 truncate text-[10px] font-semibold text-slate-400">{etiqueta}</p><p className="mt-1 font-display text-xl font-extrabold text-slate-950">{valor}</p></Card>
        ))}
      </section>

      <Card className="overflow-hidden rounded-[1.6rem] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-primario">En camino</p><h2 className="mt-1 font-display text-lg font-extrabold">Tus próximas citas</h2></div><button onClick={() => setSeccion("citas")} className="text-[10px] font-bold text-primario">Ver todas</button></div>
        <ListaCitas citas={proximas.slice(0, 4)} vacio="No tienes citas próximas." />
      </Card>
    </div>
  );

  return (
    <div className="min-h-[100dvh] w-full min-w-0 overflow-x-clip bg-[#F7F7FB]">
      {menu && <button className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setMenu(false)} aria-label="Cerrar menú" />}
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-slate-100 bg-white p-5 transition-transform", esEscritorio || menu ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex items-center justify-between"><Marca /><button onClick={() => setMenu(false)} className="rounded-xl p-2 text-slate-400 lg:hidden"><X className="h-5 w-5" /></button></div>
        <p className="mb-3 mt-10 px-3 text-[9px] font-bold uppercase tracking-[.18em] text-slate-400">Mi espacio</p>
        <nav className="space-y-1.5">{secciones.map(({ id, etiqueta, icono: Icono }) => <button key={id} onClick={() => { setSeccion(id); setMenu(false); }} className={cn("flex h-12 w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold", seccion === id ? "bg-primario text-white shadow-lg shadow-primario/20" : "text-slate-500 hover:bg-slate-50")}><Icono className="h-[18px] w-[18px]" />{etiqueta}</button>)}</nav>
        <div className="mt-auto rounded-2xl bg-slate-50 p-3.5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl text-[10px] font-bold text-white" style={{ backgroundColor: datos.empleado.color }}>{datos.empleado.iniciales}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">{datos.empleado.nombre}</span><span className="block truncate text-[9px] text-slate-400">Cuenta de empleado</span></span><button onClick={() => { cerrar(); navegar("/acceso"); }} aria-label="Cerrar sesión"><LogOut className="h-4 w-4 text-slate-400" /></button></div></div>
      </aside>

      <div className={cn("min-w-0", esEscritorio && "pl-[248px]")}>
        <header className={cn("sticky top-0 z-20 flex h-[68px] items-center border-b border-slate-100 bg-white/85 px-4 backdrop-blur-xl", !esMovil && "h-[78px] px-7")}>
          {!esMovil && !esEscritorio && <button onClick={() => setMenu(true)} className="mr-3 rounded-xl border border-slate-200 p-2.5"><Menu className="h-5 w-5" /></button>}
          {esMovil && <Marca compacta />}
          <div className={cn("min-w-0", esMovil ? "ml-3" : "")}><p className="truncate font-display text-sm font-extrabold">{secciones.find((elemento) => elemento.id === seccion)?.etiqueta}</p><p className="truncate text-[9px] text-slate-400">{datos.empleado.cargo}</p></div>
          <div className="relative ml-auto">
            <button onClick={() => setAvisos(!avisos)} className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white" aria-label="Notificaciones"><Bell className="h-[18px] w-[18px]" />{datos.notificaciones.length > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[8px] font-bold text-white">{datos.notificaciones.length}</span>}</button>
            {avisos && <div className="absolute right-0 top-12 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-slate-100 bg-white p-3 shadow-suave"><div className="flex items-center justify-between px-2 py-2"><p className="text-xs font-extrabold">Citas asignadas</p><span className="text-[9px] font-bold text-primario">Actualización automática</span></div><div className="max-h-72 space-y-1 overflow-y-auto">{datos.notificaciones.length === 0 && <p className="rounded-xl bg-slate-50 px-3 py-6 text-center text-[10px] text-slate-400">No hay avisos nuevos.</p>}{datos.notificaciones.map((aviso) => <button key={aviso.id} onClick={() => { setSeccion("citas"); setAvisos(false); }} className="flex w-full gap-3 rounded-xl bg-primario/5 p-3 text-left"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primario" /><span><span className="block text-[11px] font-bold">{aviso.titulo}</span><span className="mt-1 block text-[10px] leading-relaxed text-slate-500">{aviso.mensaje}{aviso.inicio ? ` · ${formatearFecha(aviso.inicio)}` : ""}</span></span></button>)}</div></div>}
          </div>
          <button onClick={() => { cerrar(); navegar("/acceso"); }} className="ml-2 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white" aria-label="Cerrar sesión"><UserRound className="h-[18px] w-[18px]" /></button>
        </header>

        <main className={cn("mx-auto min-w-0 max-w-6xl px-4 pt-4 sm:px-7 sm:pt-6", esMovil ? "pb-[calc(9rem+env(safe-area-inset-bottom))]" : "pb-10")}>
          {seccion === "inicio" && contenidoInicio}
          {seccion === "citas" && <div className="animate-entrada"><Card className="overflow-hidden rounded-[1.6rem] p-5 sm:p-7"><div className="mb-6"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-primario">Agenda personal</p><h1 className="mt-1 font-display text-2xl font-extrabold">Mis citas asignadas</h1><p className="mt-1 text-xs text-slate-500">Ninguna cita de otro integrante aparece en este espacio.</p></div><ListaCitas citas={datos.citas.slice().sort((a, b) => new Date(b.inicio).getTime() - new Date(a.inicio).getTime())} vacio="Todavía no tienes citas asignadas." /></Card></div>}
          {seccion === "horario" && horario && <div className="animate-entrada"><EditorHorario horario={horario} alCambiar={setHorario} alGuardar={guardarHorario} guardando={guardando} titulo="Mi semana habitual" descripcion={`Zona horaria: ${datos.tenant.zonaHoraria}`} /></div>}
        </main>
      </div>

      {esMovil && <nav className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-3 rounded-[1.4rem] border border-white/70 bg-slate-950/95 p-1.5 shadow-[0_18px_50px_rgba(15,18,35,.28)] backdrop-blur-2xl" aria-label="Navegación del empleado">{secciones.map(({ id, etiqueta, icono: Icono }) => <button key={id} onClick={() => setSeccion(id)} className={cn("flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-[1rem] text-[9px] font-bold text-white/45", seccion === id && "bg-white text-slate-950")}><Icono className="h-[18px] w-[18px]" />{etiqueta}</button>)}</nav>}
    </div>
  );
}

function ListaCitas({ citas, vacio }: { citas: Array<{ id: string; inicio: string; estado: EstadoCita; cliente: { nombre: string; telefono: string }; servicio: { nombre: string; color: string }; notas: string }>; vacio: string }) {
  if (!citas.length) return <p className="rounded-2xl bg-slate-50 px-4 py-10 text-center text-xs text-slate-400">{vacio}</p>;
  return <div className="divide-y divide-slate-100">{citas.map((cita) => { const estado = estados[cita.estado]; return <article key={cita.id} className="flex min-w-0 items-center gap-3 py-3.5"><span className="h-10 w-1 shrink-0 rounded-full" style={{ backgroundColor: cita.servicio.color }} /><div className="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-slate-50"><span className="text-[9px] font-bold text-slate-400">{new Intl.DateTimeFormat("es-CR", { day: "2-digit", month: "short", timeZone: "America/Costa_Rica" }).format(new Date(cita.inicio))}</span><span className="text-[10px] font-extrabold text-slate-700">{new Intl.DateTimeFormat("es-CR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Costa_Rica" }).format(new Date(cita.inicio))}</span></div><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold text-slate-800">{cita.cliente.nombre}</p><p className="mt-0.5 truncate text-[10px] text-slate-400">{cita.servicio.nombre} · {cita.cliente.telefono}</p>{cita.notas && <p className="mt-1 truncate text-[9px] text-slate-400">Nota: {cita.notas}</p>}</div><Badge variante={estado.variante} className="hidden shrink-0 sm:inline-flex">{estado.texto}</Badge></article>; })}</div>;
}

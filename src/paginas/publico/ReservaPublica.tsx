import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CargandoPagina, ErrorPagina } from "../../components/EstadoCarga";
import { Marca } from "../../components/Marca";
import { SelectorPaisTelefono } from "../../components/SelectorPaisTelefono";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { useMarca } from "../../contextos/MarcaContexto";
import { useNotificacion } from "../../contextos/NotificacionesContexto";
import { useCarga } from "../../hooks/useCarga";
import { useDispositivo } from "../../hooks/useDispositivo";
import { api } from "../../lib/api";
import {
  formatearTelefonoLocal,
  obtenerPaisTelefono,
  soloDigitosTelefono,
  telefonoCompleto,
  telefonoEsValido,
} from "../../lib/telefono";
import { cn, formatoFechaCompleta, formatoFechaCorta, formatoHora, formatoMoneda } from "../../lib/utilidades";
import type { Cita, FranjaDisponible, Servicio, Empleado } from "../../types";

const iconosServicio = {
  tijeras: Scissors,
  barba: UserRound,
  combo: Sparkles,
  brillo: Star,
};

const fechaLlave = (fecha: Date) => {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

function CampoTelefono({
  paisTelefono,
  telefono,
  cambiarPais,
  cambiarTelefono,
  mostrarAyuda = false,
}: {
  paisTelefono: string;
  telefono: string;
  cambiarPais: (pais: string) => void;
  cambiarTelefono: (telefono: string) => void;
  mostrarAyuda?: boolean;
}) {
  const pais = obtenerPaisTelefono(paisTelefono);
  return (
    <div>
      <div className="grid min-w-0 grid-cols-[132px_minmax(0,1fr)] gap-2 min-[430px]:grid-cols-[145px_minmax(0,1fr)]">
        <SelectorPaisTelefono valor={paisTelefono} alCambiar={cambiarPais} />
        <div className="relative min-w-0">
          <Input
            inputMode="numeric"
            autoComplete="tel-national"
            value={formatearTelefonoLocal(telefono, paisTelefono)}
            onChange={(evento) => cambiarTelefono(soloDigitosTelefono(evento.target.value, paisTelefono))}
            placeholder={pais.ejemplo}
            className="w-0 min-w-0 max-w-full pl-3 pr-9 font-semibold tracking-wide"
            style={{ inlineSize: "100%", minInlineSize: 0 }}
          />
          {telefonoEsValido(telefono, paisTelefono) && <Check className="absolute right-3 top-3.5 h-4 w-4 text-emerald-500" />}
        </div>
      </div>
      {mostrarAyuda && (
        <p className="mt-2 text-[9px] leading-relaxed text-slate-400">
          {telefonoEsValido(telefono, paisTelefono) ? <>Se guardará como <span className="font-bold text-slate-600">{telefonoCompleto(telefono, paisTelefono)}</span>.</> : <>Número local de {pais.nombre}; no escribas el prefijo {pais.indicativo}.</>}
        </p>
      )}
    </div>
  );
}

function IndicadorPasos({ paso }: { paso: number }) {
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3].map((numero) => (
        <div key={numero} className={cn("h-1.5 rounded-full transition-all", numero <= paso ? "w-9 bg-primario" : "w-5 bg-slate-200")} />
      ))}
      <span className="ml-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Paso {Math.min(paso, 3)} de 3</span>
    </div>
  );
}

function MisCitas({ abierto, cerrar }: { abierto: boolean; cerrar: () => void }) {
  const [paisTelefono, setPaisTelefono] = useState("CR");
  const [telefono, setTelefono] = useState("88881024");
  const [citas, setCitas] = useState<Cita[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [clienteNombre, setClienteNombre] = useState("");
  const [cancelandoId, setCancelandoId] = useState<string | null>(null);
  const [calificandoId, setCalificandoId] = useState<string | null>(null);
  const [estrellas, setEstrellas] = useState(5);
  const notificar = useNotificacion();

  const buscar = useCallback(async () => {
    setBuscando(true);
    try {
      const respuesta = await api.obtenerMisCitas(paisTelefono, soloDigitosTelefono(telefono, paisTelefono));
      setCitas(respuesta.citas);
      setClienteNombre(respuesta.cliente?.nombre ?? "");
    } catch (problema) {
      notificar(problema instanceof Error ? problema.message : "No pudimos buscar tus citas.", "error");
    } finally {
      setBuscando(false);
    }
  }, [paisTelefono, telefono, notificar]);

  useEffect(() => {
    if (abierto) void buscar();
  }, [abierto, buscar]);

  const cancelar = async (id: string) => {
    try {
      const respuesta = await api.cancelarCita(id, paisTelefono, soloDigitosTelefono(telefono, paisTelefono), "Cambio de planes");
      notificar(respuesta.mensaje, respuesta.bloqueadoHasta ? "info" : "exito");
      setCancelandoId(null);
      await buscar();
    } catch (problema) {
      notificar(problema instanceof Error ? problema.message : "No pudimos cancelar la cita.", "error");
    }
  };

  const calificar = async (id: string) => {
    try {
      await api.calificarCita(id, paisTelefono, soloDigitosTelefono(telefono, paisTelefono), estrellas, "Una experiencia excelente.");
      notificar("¡Gracias! Tu opinión ayuda al equipo a crecer.");
      setCalificandoId(null);
      await buscar();
    } catch (problema) {
      notificar(problema instanceof Error ? problema.message : "No pudimos guardar la calificación.", "error");
    }
  };

  return (
    <Dialog open={abierto} onOpenChange={(estado) => !estado && cerrar()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Mis citas</DialogTitle>
          <DialogDescription>Consulta, cancela o califica tus reservas usando tu número de teléfono.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <CampoTelefono paisTelefono={paisTelefono} telefono={telefono} cambiarPais={(pais) => { setPaisTelefono(pais); setTelefono(""); }} cambiarTelefono={setTelefono} />
          <Button onClick={() => void buscar()} disabled={buscando}>{buscando ? "Buscando…" : "Buscar"}</Button>
        </div>
        {clienteNombre && <p className="mt-4 text-sm font-semibold">Hola, {clienteNombre} 👋</p>}
        <div className="mt-3 max-h-[53vh] space-y-3 overflow-y-auto pr-1 barra-desplazamiento">
          {!buscando && citas.length === 0 && (
            <div className="rounded-2xl bg-slate-50 py-10 text-center text-sm text-muted-foreground">No encontramos citas para este número.</div>
          )}
          {citas.map((cita) => {
            const futura = new Date(cita.inicio) > new Date();
            const puedeCancelar = futura && ["PENDIENTE", "CONFIRMADA"].includes(cita.estado);
            const puedeCalificar = cita.estado === "COMPLETADA" && !cita.calificacion;
            return (
              <div key={cita.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-primario/10 text-primario">
                    <span className="text-[9px] font-bold uppercase">{new Intl.DateTimeFormat("es", { month: "short" }).format(new Date(cita.inicio))}</span>
                    <span className="font-display text-base font-extrabold leading-none">{new Date(cita.inicio).getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold">{cita.servicio.nombre}</p>
                      <Badge variante={cita.estado === "CANCELADA" ? "peligro" : cita.estado === "COMPLETADA" ? "exito" : "normal"}>{cita.estado.toLowerCase()}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{formatoHora.format(new Date(cita.inicio))} · con {cita.empleado.nombre}</p>
                    {cita.calificacion && (
                      <div className="mt-2 flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={cn("h-3.5 w-3.5", i < cita.calificacion!.estrellas ? "fill-amber-400 text-amber-400" : "text-slate-200")} />)}</div>
                    )}
                  </div>
                  {puedeCancelar && <Button variante="peligro" tamano="pequeno" onClick={() => setCancelandoId(cita.id)}>Cancelar</Button>}
                  {puedeCalificar && <Button variante="contorno" tamano="pequeno" onClick={() => setCalificandoId(cita.id)}>Calificar</Button>}
                </div>
                {cancelandoId === cita.id && (
                  <div className="mt-4 flex flex-col gap-3 rounded-xl bg-red-50 p-3 sm:flex-row sm:items-center">
                    <p className="flex-1 text-xs leading-relaxed text-red-700">¿Confirmas la cancelación? Esta acción cuenta para la política de reincidencia.</p>
                    <div className="flex gap-2"><Button variante="fantasma" tamano="pequeno" onClick={() => setCancelandoId(null)}>Volver</Button><Button variante="peligro" tamano="pequeno" onClick={() => void cancelar(cita.id)}>Sí, cancelar</Button></div>
                  </div>
                )}
                {calificandoId === cita.id && (
                  <div className="mt-4 rounded-xl bg-amber-50 p-3">
                    <p className="mb-2 text-xs font-bold text-amber-900">¿Cómo estuvo tu experiencia?</p>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }, (_, indice) => (
                        <button key={indice} aria-label={`${indice + 1} estrellas`} onClick={() => setEstrellas(indice + 1)}>
                          <Star className={cn("h-6 w-6 transition hover:scale-110", indice < estrellas ? "fill-amber-400 text-amber-400" : "text-amber-200")} />
                        </button>
                      ))}
                      <Button className="ml-auto" tamano="pequeno" onClick={() => void calificar(cita.id)}>Enviar opinión</Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ReservaPublica() {
  const cargar = useCallback(() => api.obtenerConfiguracion(), []);
  const { datos, cargando, error, recargar } = useCarga(cargar);
  const [paso, setPaso] = useState(1);
  const [paginaServicios, setPaginaServicios] = useState(0);
  const [servicio, setServicio] = useState<Servicio | null>(null);
  const [empleadoId, setEmpleadoId] = useState<string | undefined>();
  const [fecha, setFecha] = useState<Date>(() => {
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    return manana;
  });
  const [franjas, setFranjas] = useState<FranjaDisponible[]>([]);
  const [franja, setFranja] = useState<FranjaDisponible | null>(null);
  const [buscandoHoras, setBuscandoHoras] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [confirmada, setConfirmada] = useState<Cita | null>(null);
  const [misCitas, setMisCitas] = useState(false);
  const [formulario, setFormulario] = useState({ nombre: "", paisTelefono: "CR", telefono: "", correo: "", notas: "" });
  const notificar = useNotificacion();
  const { esMovil } = useDispositivo();
  const { marca } = useMarca();
  const posicionFondo = { izquierda: "left center", centro: "center", derecha: "right center" }[marca.posicionFondo];

  const fechas = useMemo(() => {
    const resultado: Date[] = [];
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    while (resultado.length < 8) {
      cursor.setDate(cursor.getDate() + 1);
      if (cursor.getDay() !== 0) resultado.push(new Date(cursor));
    }
    return resultado;
  }, []);

  useEffect(() => {
    if (!servicio || paso !== 2) return;
    setBuscandoHoras(true);
    setFranja(null);
    api.obtenerDisponibilidad(servicio.id, fechaLlave(fecha), empleadoId)
      .then(setFranjas)
      .catch((problema) => notificar(problema instanceof Error ? problema.message : "No pudimos consultar la agenda.", "error"))
      .finally(() => setBuscandoHoras(false));
  }, [servicio, fecha, empleadoId, paso, notificar]);

  if (cargando) return <div className="min-h-screen bg-white"><CargandoPagina texto="Abriendo la agenda de Nébula…" /></div>;
  if (error || !datos) return <div className="min-h-screen bg-white"><ErrorPagina mensaje={error} reintentar={recargar} /></div>;

  const serviciosBorrador = localStorage.getItem("nebula:servicios");
  const empleadosBorrador = localStorage.getItem("nebula:empleados");
  const serviciosTotales = serviciosBorrador ? JSON.parse(serviciosBorrador) as Servicio[] : datos.servicios;
  const empleadosTotales = empleadosBorrador ? JSON.parse(empleadosBorrador) as Empleado[] : datos.empleados;
  
  const empleadosServicio = servicio ? empleadosTotales.filter((empleado) => empleado.servicioIds.includes(servicio.id)) : [];

  const avanzarServicio = (seleccion: Servicio) => {
    setServicio(seleccion);
    setEmpleadoId(undefined);
    setFranja(null);
    setPaso(2);
  };

  const confirmar = async () => {
    if (!servicio || !franja || !formulario.nombre.trim() || !telefonoEsValido(formulario.telefono, formulario.paisTelefono) || !formulario.correo.includes("@")) {
      notificar("Completa nombre, teléfono y un correo válido.", "error");
      return;
    }
    setEnviando(true);
    try {
      const respuesta = await api.crearCita({
        servicioId: servicio.id,
        empleadoId,
        inicio: franja.inicio,
        cliente: { nombre: formulario.nombre.trim(), paisTelefono: formulario.paisTelefono, telefono: soloDigitosTelefono(formulario.telefono, formulario.paisTelefono), correo: formulario.correo.trim() },
        notas: formulario.notas,
      });
      setConfirmada(respuesta.cita);
    } catch (problema) {
      notificar(problema instanceof Error ? problema.message : "No pudimos confirmar tu cita.", "error");
      setPaso(2);
    } finally {
      setEnviando(false);
    }
  };

  const reiniciar = () => {
    setPaso(1); setServicio(null); setEmpleadoId(undefined); setFranja(null); setConfirmada(null);
    setFormulario({ nombre: "", paisTelefono: "CR", telefono: "", correo: "", notas: "" });
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[38%_62%]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-slate-950 lg:flex lg:flex-col lg:p-10 xl:p-14">
        {marca.mostrarImagenFondo && <div className="absolute inset-0 scale-[1.02] bg-cover" style={{ backgroundImage: `url(${marca.fondoReservas})`, backgroundPosition: posicionFondo }} />}
        <div className="absolute inset-0 bg-slate-950" style={{ opacity: marca.mostrarImagenFondo ? marca.intensidadFondo / 100 : 0.96 }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20" />
        <div className="absolute -left-28 top-1/4 h-72 w-72 rounded-full bg-primario/30 blur-[90px]" />
        <div className="absolute -right-20 bottom-16 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-[100px]" />
        <div className="relative z-10"><Marca invertida /></div>
        <div className="relative z-10 my-auto max-w-md">
          <Badge className="mb-6 border border-white/10 bg-white/10 text-white">RESERVAS EN LÍNEA 24/7</Badge>
          <h1 className="font-editorial text-[58px] font-normal leading-[.98] tracking-[-.025em] text-white xl:text-[68px]">
            {marca.lemaPrincipal}<br /><span className="italic text-white/72">{marca.lemaDestacado}</span>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">{marca.descripcion}</p>
          <div className="mt-10 flex items-center gap-3">
            <div className="flex -space-x-2">
              {datos.empleados.map((empleado) => <div key={empleado.id} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-950 text-[9px] font-extrabold text-white" style={{ backgroundColor: empleado.color }}>{empleado.iniciales}</div>)}
            </div>
            <div><div className="flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-3 w-3 fill-amber-300 text-amber-300" />)}</div><p className="mt-1 text-[10px] font-medium text-white/45">+240 clientes felices este mes</p></div>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-[11px] text-white/40">
          <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {marca.direccion}</span>
          <span>{marca.telefono}</span>
        </div>
      </aside>

      <main className="min-h-screen bg-[#FCFCFE]">
        <header className={cn("sticky top-0 z-30 flex items-center border-b border-slate-100 bg-white/90 backdrop-blur-2xl", esMovil ? "h-[68px] px-4" : "h-[74px] px-9 lg:px-12")}>
          <div className="lg:hidden"><Marca compacta={esMovil} /></div>
          {esMovil && <p className="ml-2.5 max-w-[130px] truncate text-xs font-extrabold">{datos.tenant.nombre}</p>}
          <div className="ml-auto flex items-center gap-2">
            <Button variante="fantasma" tamano="pequeno" onClick={() => setMisCitas(true)}>Mis citas</Button>
            <Button variante="contorno" tamano="pequeno" asChild className="hidden sm:inline-flex"><Link to="/panel">Panel del negocio</Link></Button>
          </div>
        </header>

        <div className={cn("mx-auto flex max-w-4xl flex-col", esMovil ? "min-h-[calc(100vh-68px)] px-4 pb-10 pt-4" : "min-h-[calc(100vh-74px)] px-9 py-8 lg:justify-center lg:px-14 lg:py-12")}>
          {esMovil && paso === 1 && !confirmada && (
            <div className="relative mb-6 h-28 overflow-hidden bg-slate-950 shadow-movil radio-marca">
              {marca.mostrarImagenFondo && <div className="absolute inset-0 bg-cover" style={{ backgroundImage: `url(${marca.fondoReservas})`, backgroundPosition: posicionFondo }} />}
              <div className="absolute inset-0 bg-slate-950" style={{ opacity: marca.mostrarImagenFondo ? Math.max(.32, marca.intensidadFondo / 100) : .92 }} />
              <div className="absolute inset-x-4 bottom-4 text-white"><p className="text-[9px] font-bold uppercase tracking-[.16em] text-white/60">{marca.tipoNegocio}</p><p className="mt-1 font-editorial text-xl leading-none">{marca.lemaPrincipal}</p></div>
            </div>
          )}
          {!confirmada ? (
            <div className="w-full animate-entrada">
              <div className="mb-8 flex items-center justify-between">
                {paso > 1 ? (
                  <button className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-primario" onClick={() => setPaso(paso - 1)}><ChevronLeft className="h-4 w-4" /> Volver</button>
                ) : <span />}
                <IndicadorPasos paso={paso} />
              </div>

              {paso === 1 && (
                <section>
                  <p className="text-xs font-bold uppercase tracking-[.18em] text-primario">{marca.paso1Etiqueta}</p>
                  <h2 className={cn("mt-2 tracking-[-.025em]", esMovil ? "font-editorial text-[34px] leading-[1.05]" : "font-display text-4xl font-extrabold")}>{marca.paso1Titulo}</h2>
                  <p className="mt-3 text-sm text-muted-foreground">{marca.paso1Descripcion}</p>
                  <div className={cn("grid", esMovil ? "mt-6 gap-2.5" : "mt-8 gap-3 sm:grid-cols-2")}>
                    {serviciosTotales.slice(paginaServicios * 4, (paginaServicios + 1) * 4).map((elemento) => {
                      const Icono = iconosServicio[elemento.icono as keyof typeof iconosServicio] || iconosServicio["tijeras"];
                      if (esMovil) return (
                        <button key={elemento.id} onClick={() => avanzarServicio(elemento)} className="group grid min-h-[92px] grid-cols-[48px_1fr_auto] items-center gap-3 rounded-[1.45rem] border border-slate-100 bg-white p-3.5 text-left shadow-movil transition active:scale-[.985]">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: `${elemento.color}18`, color: elemento.color }}><Icono className="h-5 w-5" /></div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold">{elemento.nombre}</p>
                            <p className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400"><Clock3 className="h-3 w-3" /> {elemento.duracionMinutos} min <span>·</span> <span className="font-bold text-slate-700">{formatoMoneda.format(elemento.precio)}</span></p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-300" />
                        </button>
                      );
                      return (
                        <button key={elemento.id} onClick={() => avanzarServicio(elemento)} className="group flex min-h-[150px] flex-col rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-[0_10px_35px_rgba(34,31,75,.05)] transition hover:-translate-y-1 hover:border-primario/30 hover:shadow-suave">
                          <div className="flex items-start justify-between">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: `${elemento.color}18`, color: elemento.color }}><Icono className="h-5 w-5" /></div>
                            <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-primario" />
                          </div>
                          <p className="mt-5 font-display text-base font-extrabold">{elemento.nombre}</p>
                          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{elemento.descripcion}</p>
                          <div className="mt-4 flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 text-slate-400"><Clock3 className="h-3.5 w-3.5" /> {elemento.duracionMinutos} min</span><span className="font-bold">{formatoMoneda.format(elemento.precio)}</span></div>
                        </button>
                      );
                    })}
                  </div>
                  {serviciosTotales.length > 4 && (
                    <div className="mt-6 flex items-center justify-center gap-4">
                      <Button
                        variante="fantasma"
                        tamano="pequeno"
                        disabled={paginaServicios === 0}
                        onClick={() => setPaginaServicios(p => p - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" /> Anterior
                      </Button>
                      <span className="text-[11px] font-bold text-slate-500">
                        {paginaServicios + 1} / {Math.ceil(serviciosTotales.length / 4)}
                      </span>
                      <Button
                        variante="fantasma"
                        tamano="pequeno"
                        disabled={(paginaServicios + 1) * 4 >= serviciosTotales.length}
                        onClick={() => setPaginaServicios(p => p + 1)}
                      >
                        Siguiente <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </section>
              )}

              {paso === 2 && servicio && (
                <section>
                  <p className="text-xs font-bold uppercase tracking-[.18em] text-primario">Fecha y hora</p>
                  <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div><h2 className={cn("tracking-[-.025em]", esMovil ? "font-editorial text-[34px] leading-tight" : "font-display text-3xl font-extrabold")}>Elige tu momento</h2><p className="mt-2 text-sm text-muted-foreground">Solo mostramos espacios realmente disponibles.</p></div>
                    <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold shadow-sm"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: servicio.color }} /> {servicio.nombre}</div>
                  </div>

                  <div className="mt-7">
                    <div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold text-slate-700">Profesional</p><span className="text-[10px] text-slate-400">Opcional</span></div>
                    <div className="flex gap-2 overflow-x-auto pb-2 barra-desplazamiento">
                      <button onClick={() => setEmpleadoId(undefined)} className={cn("flex min-w-[155px] items-center gap-2.5 rounded-2xl border p-3 text-left transition", !empleadoId ? "border-primario bg-primario/5 ring-2 ring-primario/10" : "border-slate-100 bg-white")}>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white"><UsersRound className="h-4 w-4" /></div><div><p className="text-xs font-bold">Cualquiera</p><p className="mt-0.5 text-[9px] text-slate-400">Mejor disponibilidad</p></div>
                      </button>
                      {empleadosServicio.map((empleado) => (
                        <button key={empleado.id} onClick={() => setEmpleadoId(empleado.id)} className={cn("flex min-w-[155px] items-center gap-2.5 rounded-2xl border p-3 text-left transition", empleadoId === empleado.id ? "border-primario bg-primario/5 ring-2 ring-primario/10" : "border-slate-100 bg-white")}>
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl text-[10px] font-extrabold text-white" style={{ backgroundColor: empleado.color }}>{empleado.iniciales}</div><div><p className="text-xs font-bold">{empleado.nombre.split(" ")[0]}</p><p className="mt-0.5 text-[9px] text-slate-400">{empleado.cargo}</p></div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="mb-3 text-xs font-bold text-slate-700">Día</p>
                    <div className="flex gap-2 overflow-x-auto pb-2 barra-desplazamiento">
                      {fechas.map((dia) => (
                        <button key={dia.toISOString()} onClick={() => setFecha(dia)} className={cn("flex min-w-[66px] flex-col items-center rounded-2xl border px-3 py-3 transition", fechaLlave(fecha) === fechaLlave(dia) ? "border-primario bg-primario text-white shadow-lg shadow-primario/20" : "border-slate-100 bg-white text-slate-500 hover:border-primario/30")}>
                          <span className="text-[9px] font-bold uppercase">{new Intl.DateTimeFormat("es", { weekday: "short" }).format(dia).replace(".", "")}</span><span className="mt-1 font-display text-xl font-extrabold leading-none">{dia.getDate()}</span><span className="mt-1 text-[9px] font-semibold uppercase">{new Intl.DateTimeFormat("es", { month: "short" }).format(dia).replace(".", "")}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold text-slate-700">Horarios disponibles</p>{!empleadoId && franjas.length > 0 && <span className="flex items-center gap-1 text-[10px] text-emerald-600"><ShieldCheck className="h-3.5 w-3.5" /> Asignación inteligente</span>}</div>
                    {buscandoHoras ? (
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">{Array.from({ length: 12 }, (_, i) => <div key={i} className="h-11 animate-pulse rounded-xl bg-slate-100" />)}</div>
                    ) : franjas.length ? (
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                        {franjas.map((hora) => <button key={hora.inicio} onClick={() => setFranja(hora)} className={cn("rounded-xl border py-3 text-xs font-bold transition", franja?.inicio === hora.inicio ? "border-primario bg-primario text-white shadow-md shadow-primario/20" : "border-slate-100 bg-white text-slate-600 hover:border-primario hover:text-primario")}>{new Intl.DateTimeFormat("es-CR", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "America/Costa_Rica" }).format(new Date(hora.inicio))}</button>)}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-8 text-center"><CalendarDays className="mx-auto h-5 w-5 text-slate-300" /><p className="mt-2 text-xs font-semibold text-slate-500">No quedan espacios para este día.</p><p className="mt-1 text-[10px] text-slate-400">Prueba otra fecha o elige “Cualquiera”.</p></div>
                    )}
                  </div>
                  <div className={cn("mt-8 flex justify-end", esMovil && franja && "sticky bottom-3 z-20")}><Button tamano="grande" className={cn(esMovil && "w-full shadow-[0_14px_32px_rgba(103,89,232,.32)]")} disabled={!franja} onClick={() => setPaso(3)}>Continuar <ChevronRight className="h-4 w-4" /></Button></div>
                </section>
              )}

              {paso === 3 && servicio && franja && (
                <section>
                  <p className="text-xs font-bold uppercase tracking-[.18em] text-primario">Último paso</p>
                  <h2 className={cn("mt-2 tracking-[-.025em]", esMovil ? "font-editorial text-[34px] leading-tight" : "font-display text-3xl font-extrabold")}>Cuéntanos quién eres</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Te enviaremos la confirmación y cualquier actualización.</p>
                  <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_280px]">
                    <div className="space-y-4">
                      <label className="block space-y-2 text-xs font-bold">Nombre completo<Input autoFocus placeholder="Ej. Andrea Solano" value={formulario.nombre} onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })} /></label>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block space-y-2 text-xs font-bold">Teléfono<CampoTelefono paisTelefono={formulario.paisTelefono} telefono={formulario.telefono} cambiarPais={(paisTelefono) => setFormulario({ ...formulario, paisTelefono, telefono: "" })} cambiarTelefono={(telefono) => setFormulario({ ...formulario, telefono })} mostrarAyuda /></label>
                        <label className="block space-y-2 text-xs font-bold">Correo electrónico<Input type="email" placeholder="tu@correo.com" value={formulario.correo} onChange={(evento) => setFormulario({ ...formulario, correo: evento.target.value })} /></label>
                      </div>
                      <label className="block space-y-2 text-xs font-bold">Notas para el equipo <span className="font-normal text-slate-400">(opcional)</span><textarea className="min-h-24 w-full resize-none rounded-xl border border-borde bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-300 focus:border-primario/50 focus:ring-4 focus:ring-primario/10" placeholder="¿Hay algo que debamos saber?" value={formulario.notas} onChange={(evento) => setFormulario({ ...formulario, notas: evento.target.value })} /></label>
                    </div>
                    <div className="h-fit rounded-3xl bg-slate-950 p-5 text-white">
                      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-white/40">Tu reserva</p>
                      <p className="mt-4 font-display text-lg font-extrabold">{servicio.nombre}</p>
                      <div className="mt-5 space-y-3 border-y border-white/10 py-4 text-xs text-white/65">
                        <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primario" /> {formatoFechaCorta.format(fecha)}</p>
                        <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-primario" /> {formatoHora.format(new Date(franja.inicio))} · {servicio.duracionMinutos} min</p>
                        <p className="flex items-center gap-2"><UserRound className="h-4 w-4 text-primario" /> {empleadoId ? franjas.find((elemento) => elemento.inicio === franja.inicio)?.empleadoNombre : `${franja.empleadoNombre} (sugerido)`}</p>
                      </div>
                      <div className="mt-4 flex items-end justify-between"><span className="text-xs text-white/45">Total estimado</span><span className="font-display text-xl font-extrabold">{formatoMoneda.format(servicio.precio)}</span></div>
                    </div>
                  </div>
                  <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-sm text-[10px] leading-relaxed text-slate-400">Al confirmar aceptas la política de cancelación de {datos.tenant.politicaCancelacionHoras} horas y el control de cancelaciones recurrentes.</p>
                    <Button tamano="grande" onClick={() => void confirmar()} disabled={enviando}>{enviando ? "Confirmando…" : "Confirmar cita"} <Check className="h-4 w-4" /></Button>
                  </div>
                </section>
              )}
            </div>
          ) : (
            <section className="mx-auto w-full max-w-xl animate-entrada text-center">
              <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-emerald-50 text-emerald-500"><div className="absolute inset-0 animate-ping rounded-[2rem] bg-emerald-100 opacity-30" /><BadgeCheck className="relative h-11 w-11" /></div>
              <p className="mt-7 text-xs font-bold uppercase tracking-[.18em] text-emerald-600">Reserva confirmada</p>
              <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight">¡Nos vemos pronto!</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">Tu cita quedó agendada con {confirmada.empleado.nombre}. En una integración real recibirías la confirmación por WhatsApp o correo.</p>
              <div className="mx-auto mt-8 max-w-md rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-suave">
                <div className="flex items-center justify-between"><div><p className="text-xs text-slate-400">Servicio</p><p className="mt-1 font-display text-lg font-extrabold">{confirmada.servicio.nombre}</p></div><span className="rounded-xl bg-primario/10 px-3 py-2 text-sm font-extrabold text-primario">{formatoMoneda.format(confirmada.servicio.precio)}</span></div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t pt-5"><div><p className="text-[10px] uppercase text-slate-400">Fecha</p><p className="mt-1 text-xs font-bold capitalize">{formatoFechaCompleta.format(new Date(confirmada.inicio))}</p></div><div><p className="text-[10px] uppercase text-slate-400">Hora</p><p className="mt-1 text-xs font-bold">{formatoHora.format(new Date(confirmada.inicio))}</p></div></div>
              </div>
              <div className="mt-7 flex justify-center gap-3"><Button variante="contorno" onClick={() => setMisCitas(true)}>Ver mis citas</Button><Button onClick={reiniciar}>Hacer otra reserva</Button></div>
              <button className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-primario" onClick={reiniciar}><ArrowLeft className="h-3.5 w-3.5" /> Volver al inicio</button>
            </section>
          )}
        </div>
      </main>
      <MisCitas abierto={misCitas} cerrar={() => setMisCitas(false)} />
    </div>
  );
}

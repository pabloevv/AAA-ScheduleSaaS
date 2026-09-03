import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  CircleUserRound,
  Clock3,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Paintbrush,
  Phone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { EmblemaMarca } from "../components/EmblemaMarca";
import { IconoMarca } from "../components/IconoMarca";
import { Marca } from "../components/Marca";
import { Button } from "../components/ui/button";
import { EditorServiciosBeta } from "./EditorServiciosBeta";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Switch } from "../components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { TEMAS_PREDEFINIDOS, type IconoMarcaId } from "../config/temas";
import { useMarca } from "../contextos/MarcaContexto";
import { useNotificacion } from "../contextos/NotificacionesContexto";
import { useDispositivo } from "../hooks/useDispositivo";
import { cn } from "../lib/utilidades";

const enlaces = [
  { ruta: "/panel", etiqueta: "Resumen", icono: LayoutDashboard },
  { ruta: "/agenda", etiqueta: "Agenda", icono: CalendarDays },
  { ruta: "/horarios", etiqueta: "Horarios", icono: Clock3 },
];

const titulos: Record<string, { titulo: string; texto: string }> = {
  "/panel": { titulo: "Resumen del negocio", texto: "Todo lo importante, en un solo lugar." },
  "/agenda": { titulo: "Agenda del equipo", texto: "Organiza y consulta las próximas citas." },
  "/horarios": { titulo: "Horarios de trabajo", texto: "Configura la disponibilidad real de cada persona." },
};

function PersonalizarMarca({ abierto, cerrar }: { abierto: boolean; cerrar: () => void }) {
  const { marca, actualizar } = useMarca();
  const [borrador, setBorrador] = useState(marca);
  const notificar = useNotificacion();
  const iconos: { id: IconoMarcaId; nombre: string }[] = [
    { id: "iniciales", nombre: "Iniciales" },
    { id: "tijeras", nombre: "Tijeras" },
    { id: "flor", nombre: "Bienestar" },
    { id: "auto", nombre: "Automóvil" },
    { id: "gotas", nombre: "Agua" },
    { id: "destello", nombre: "Belleza" },
  ];

  useEffect(() => {
    if (abierto) setBorrador(marca);
  }, [abierto, marca]);

  const aplicarTema = (temaId: string) => {
    const tema = TEMAS_PREDEFINIDOS.find((elemento) => elemento.id === temaId);
    if (!tema) return;
    setBorrador((actual) => ({
      ...actual,
      ...tema.valores,
      nombre: actual.nombre,
      logo: actual.logo,
      logoImagen: actual.logoImagen,
      direccion: actual.direccion,
      telefono: actual.telefono,
    }));
  };

  const subirFondo = (archivo?: File) => {
    if (!archivo) return;
    if (!archivo.type.startsWith("image/")) {
      notificar("Selecciona un archivo de imagen válido.", "error");
      return;
    }
    if (archivo.size > 1_500_000) {
      notificar("Para esta demo, la imagen debe pesar menos de 1.5 MB.", "error");
      return;
    }
    const lector = new FileReader();
    lector.onload = () => setBorrador((actual) => ({ ...actual, fondoReservas: String(lector.result), mostrarImagenFondo: true, temaId: "personalizado" }));
    lector.readAsDataURL(archivo);
  };

  const subirLogo = (archivo?: File) => {
    if (!archivo) return;
    if (!archivo.type.startsWith("image/")) {
      notificar("Selecciona un archivo de imagen válido (PNG, JPG o WebP).", "error");
      return;
    }
    if (archivo.size > 2_000_000) {
      notificar("El logotipo debe pesar menos de 2 MB.", "error");
      return;
    }
    const lector = new FileReader();
    lector.onload = () => setBorrador((actual) => ({ ...actual, logoImagen: String(lector.result), temaId: "personalizado" }));
    lector.readAsDataURL(archivo);
  };

  return (
    <Dialog open={abierto} onOpenChange={(estado) => !estado && cerrar()}>
      <DialogContent className="max-w-3xl p-0">
        <DialogHeader>
          <div className="px-6 pt-6">
          <DialogTitle>Diseña la experiencia de tu negocio</DialogTitle>
          <DialogDescription>
            Personaliza el portal público sin tocar código. Los cambios se guardan en este dispositivo durante la beta.
          </DialogDescription>
          </div>
        </DialogHeader>
        <Tabs defaultValue="estilos" className="px-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger className="px-1 text-[9px] sm:px-3 sm:text-xs" value="estilos">Estilos</TabsTrigger>
            <TabsTrigger className="px-1 text-[9px] sm:px-3 sm:text-xs" value="marca">Marca</TabsTrigger>
            <TabsTrigger className="px-1 text-[9px] sm:px-3 sm:text-xs" value="portada">Portada</TabsTrigger>
            <TabsTrigger className="px-1 text-[9px] sm:px-3 sm:text-xs" value="servicios">Servicios</TabsTrigger>
            <TabsTrigger className="px-1 text-[9px] sm:px-3 sm:text-xs" value="contacto">Contacto</TabsTrigger>
          </TabsList>

          <TabsContent value="estilos">
            <div className="grid gap-3 sm:grid-cols-2">
              {TEMAS_PREDEFINIDOS.map((tema) => (
                <button
                  key={tema.id}
                  onClick={() => aplicarTema(tema.id)}
                  className={cn("group overflow-hidden rounded-2xl border-2 bg-white text-left transition hover:-translate-y-0.5 hover:shadow-tarjeta", borrador.temaId === tema.id ? "border-primario" : "border-transparent ring-1 ring-slate-100")}
                >
                  <div className="relative h-24 bg-cover bg-center" style={{ backgroundImage: `url(${tema.valores.fondoReservas})` }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/45 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-slate-800">{tema.etiqueta}</span>
                    {borrador.temaId === tema.id && <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-primario text-white"><Check className="h-3.5 w-3.5" /></span>}
                  </div>
                  <div className="flex items-center gap-3 p-3.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ backgroundColor: tema.valores.color }}><IconoMarca icono={tema.valores.icono} className="h-4 w-4" /></div>
                    <div><p className="text-xs font-extrabold">{tema.nombre}</p><p className="mt-0.5 text-[10px] text-slate-400">{tema.descripcion}</p></div>
                    <div className="ml-auto flex -space-x-1">{[tema.valores.color, tema.valores.colorSecundario, tema.valores.colorFondo].map((color) => <span key={color} className="h-4 w-4 rounded-full border-2 border-white" style={{ backgroundColor: color }} />)}</div>
                  </div>
                </button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="marca">
            <div className="grid gap-5 sm:grid-cols-[190px_1fr]">
              <div className="flex min-h-44 flex-col items-center justify-center rounded-3xl p-5 text-center" style={{ backgroundColor: borrador.colorFondo }}>
                <EmblemaMarca marca={borrador} className="h-16 w-16" iconoClassName="h-7 w-7 text-lg" />
                <p className="mt-4 text-sm font-extrabold">{borrador.nombre || "Tu negocio"}</p>
                <p className="mt-1 text-[10px] text-slate-500">{borrador.tipoNegocio}</p>
              </div>
              <div className="space-y-4">
                <label className="block space-y-2 text-xs font-bold">Nombre del negocio<Input value={borrador.nombre} onChange={(evento) => setBorrador({ ...borrador, nombre: evento.target.value })} /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-2 text-xs font-bold">Tipo de negocio<Input value={borrador.tipoNegocio} onChange={(evento) => setBorrador({ ...borrador, tipoNegocio: evento.target.value, temaId: "personalizado" })} /></label>
                  <label className="block space-y-2 text-xs font-bold">Iniciales<Input maxLength={2} value={borrador.logo} onChange={(evento) => setBorrador({ ...borrador, logo: evento.target.value })} /></label>
                </div>
              </div>
            </div>
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-bold">Icono de la marca</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {iconos.map((icono) => (
                  <button key={icono.id} onClick={() => setBorrador({ ...borrador, icono: icono.id, temaId: "personalizado" })} className={cn("flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border text-[9px] font-bold transition", borrador.icono === icono.id ? "border-primario bg-primario/5 text-primario" : "border-slate-100 text-slate-400 hover:bg-slate-50")}>
                    {icono.id === "iniciales" ? <span className="text-sm font-extrabold">AB</span> : <IconoMarca icono={icono.id} className="h-5 w-5" />}{icono.nombre}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-dashed border-slate-200 p-4">
              <p className="mb-3 text-xs font-bold">Logotipo personalizado</p>
              {borrador.logoImagen ? (
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden"
                    style={{
                      backgroundColor: borrador.mostrarFondoLogo ? borrador.colorFondoLogo : "transparent",
                      borderRadius: `min(${borrador.radioMarca}px, 16px)`,
                      backgroundImage: !borrador.mostrarFondoLogo ? "repeating-conic-gradient(#e2e2e2 0% 25%, transparent 0% 50%)" : undefined,
                      backgroundSize: !borrador.mostrarFondoLogo ? "12px 12px" : undefined,
                    }}
                  >
                    <img src={borrador.logoImagen} alt="Logo" className="h-[82%] w-[82%] object-contain" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <p className="text-[10px] font-bold text-emerald-600">✓ Imagen cargada</p>
                    <Button variante="peligro" tamano="pequeno" onClick={() => setBorrador({ ...borrador, logoImagen: "", temaId: "personalizado" })}>
                      <Trash2 className="h-3.5 w-3.5" /> Eliminar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 rounded-xl bg-slate-50 py-6">
                  <Upload className="h-6 w-6 text-slate-300" />
                  <p className="text-[11px] text-slate-400">PNG, JPG o WebP · máx. 2 MB</p>
                  <input id="subir-logo" type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(evento) => subirLogo(evento.target.files?.[0])} />
                  <Button variante="contorno" tamano="pequeno" asChild>
                    <label htmlFor="subir-logo" className="cursor-pointer"><Upload className="h-3.5 w-3.5" /> Subir logotipo</label>
                  </Button>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                  <Switch checked={borrador.mostrarFondoLogo} onCheckedChange={(mostrarFondoLogo) => setBorrador({ ...borrador, mostrarFondoLogo, temaId: "personalizado" })} />
                  Fondo del logo
                </div>
                {borrador.mostrarFondoLogo && (
                  <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                    <input type="color" className="h-7 w-7 cursor-pointer rounded-md border-0 bg-transparent p-0" value={borrador.colorFondoLogo} onChange={(evento) => setBorrador({ ...borrador, colorFondoLogo: evento.target.value, temaId: "personalizado" })} />
                    <span className="font-mono uppercase">{borrador.colorFondoLogo}</span>
                  </label>
                )}
              </div>
              <p className="mt-2 text-[9px] text-slate-400">La imagen reemplaza al icono en cabecera y portada. Desactívala eliminándola para volver al icono.</p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { campo: "color" as const, etiqueta: "Color principal" },
                { campo: "colorSecundario" as const, etiqueta: "Color secundario" },
                { campo: "colorFondo" as const, etiqueta: "Fondo de interfaz" },
              ].map(({ campo, etiqueta }) => (
                <label key={campo} className="rounded-2xl border border-slate-100 p-3 text-[10px] font-bold text-slate-500">
                  <span className="mb-2 block">{etiqueta}</span>
                  <span className="flex items-center gap-2"><input type="color" className="h-9 w-11 cursor-pointer rounded-lg border-0 bg-transparent p-0" value={borrador[campo]} onChange={(evento) => setBorrador({ ...borrador, [campo]: evento.target.value, temaId: "personalizado" })} /><span className="font-mono text-[10px] uppercase">{borrador[campo]}</span></span>
                </label>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="portada">
            <div className="relative h-44 overflow-hidden rounded-3xl bg-slate-950 bg-cover" style={{ backgroundImage: borrador.mostrarImagenFondo ? `url(${borrador.fondoReservas})` : undefined, backgroundPosition: borrador.posicionFondo }}>
              <div className="absolute inset-0 bg-slate-950" style={{ opacity: borrador.intensidadFondo / 100 }} />
              <div className="absolute inset-x-5 bottom-5 text-white"><p className="font-editorial text-2xl leading-none">{borrador.lemaPrincipal}</p><p className="font-editorial text-2xl italic leading-tight text-white/70">{borrador.lemaDestacado}</p></div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <input id="subir-fondo" type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(evento) => subirFondo(evento.target.files?.[0])} />
              <Button variante="contorno" tamano="pequeno" asChild><label htmlFor="subir-fondo" className="cursor-pointer"><Upload className="h-3.5 w-3.5" /> Subir imagen</label></Button>
              <div className="ml-auto flex items-center gap-2 text-[10px] font-bold text-slate-500"><Switch checked={borrador.mostrarImagenFondo} onCheckedChange={(mostrarImagenFondo) => setBorrador({ ...borrador, mostrarImagenFondo, temaId: "personalizado" })} /> Mostrar imagen</div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2 text-xs font-bold">Frase principal<Input value={borrador.lemaPrincipal} onChange={(evento) => setBorrador({ ...borrador, lemaPrincipal: evento.target.value, temaId: "personalizado" })} /></label>
              <label className="block space-y-2 text-xs font-bold">Frase destacada<Input value={borrador.lemaDestacado} onChange={(evento) => setBorrador({ ...borrador, lemaDestacado: evento.target.value, temaId: "personalizado" })} /></label>
            </div>
            <label className="mt-4 block space-y-2 text-xs font-bold">Descripción<Input value={borrador.descripcion} onChange={(evento) => setBorrador({ ...borrador, descripcion: evento.target.value, temaId: "personalizado" })} /></label>
            <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto]">
              <label className="block text-xs font-bold">Oscurecer fondo: {borrador.intensidadFondo}%<input type="range" min="15" max="85" value={borrador.intensidadFondo} onChange={(evento) => setBorrador({ ...borrador, intensidadFondo: Number(evento.target.value), temaId: "personalizado" })} className="mt-3 w-full accent-primario" /></label>
              <div><p className="mb-2 text-xs font-bold">Posición</p><div className="flex rounded-xl bg-slate-100 p-1">{(["izquierda", "centro", "derecha"] as const).map((posicion) => <button key={posicion} onClick={() => setBorrador({ ...borrador, posicionFondo: posicion, temaId: "personalizado" })} className={cn("rounded-lg px-2.5 py-2 text-[9px] font-bold capitalize", borrador.posicionFondo === posicion && "bg-white shadow-sm")}>{posicion}</button>)}</div></div>
            </div>
            <p className="mt-3 flex items-center gap-2 text-[10px] text-slate-400"><ImageIcon className="h-3.5 w-3.5" /> PNG, JPG o WebP. Máximo 1.5 MB en esta demo.</p>
          </TabsContent>

          <TabsContent value="servicios">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-extrabold">Textos de la sección de servicios</p>
              <p className="mt-1 text-[11px] text-slate-500">Personaliza cómo invitas a tus clientes a reservar.</p>
              <div className="mt-5 space-y-4">
                <label className="block space-y-2 text-xs font-bold">Etiqueta superior (ej. Comencemos)<Input value={borrador.paso1Etiqueta} onChange={(evento) => setBorrador({ ...borrador, paso1Etiqueta: evento.target.value, temaId: "personalizado" })} /></label>
                <label className="block space-y-2 text-xs font-bold">Título principal<Input value={borrador.paso1Titulo} onChange={(evento) => setBorrador({ ...borrador, paso1Titulo: evento.target.value, temaId: "personalizado" })} /></label>
                <label className="block space-y-2 text-xs font-bold">Descripción corta<Input value={borrador.paso1Descripcion} onChange={(evento) => setBorrador({ ...borrador, paso1Descripcion: evento.target.value, temaId: "personalizado" })} /></label>
              </div>
            </div>
            <EditorServiciosBeta />
          </TabsContent>

          <TabsContent value="contacto">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-extrabold">Información visible para tus clientes</p>
              <p className="mt-1 text-[11px] text-slate-500">Aparece en la portada pública y en la confirmación de la reserva.</p>
              <div className="mt-5 space-y-4">
                <label className="block space-y-2 text-xs font-bold">Ubicación<div className="relative"><MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" /><Input className="pl-10" value={borrador.direccion} onChange={(evento) => setBorrador({ ...borrador, direccion: evento.target.value })} /></div></label>
                <label className="block space-y-2 text-xs font-bold">Teléfono del negocio<div className="relative"><Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" /><Input className="pl-10" value={borrador.telefono} onChange={(evento) => setBorrador({ ...borrador, telefono: evento.target.value })} /></div></label>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="sticky bottom-0 mt-2 flex items-center justify-between gap-3 border-t border-slate-100 bg-white px-6 py-4">
          <div className="hidden items-center gap-2 sm:flex"><span className="h-2.5 w-2.5 rounded-full bg-primario" /><p className="text-[10px] font-bold text-slate-500">{borrador.tipoNegocio}</p></div>
          <Button
            className="ml-auto min-w-44"
            onClick={() => {
              actualizar(borrador);
              notificar("Identidad, portada y contacto actualizados.");
              cerrar();
            }}
          ><Check className="h-4 w-4" /> Guardar personalización</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function LayoutAdministrador() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [personalizar, setPersonalizar] = useState(() => new URLSearchParams(window.location.search).get("personalizar") === "1");
  const [notificaciones, setNotificaciones] = useState(false);
  const ubicacion = useLocation();
  const encabezado = titulos[ubicacion.pathname] ?? titulos["/panel"];
  const { marca } = useMarca();
  const { esMovil, esTableta, esEscritorio } = useDispositivo();

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip" style={{ background: "radial-gradient(circle at 70% -20%, hsl(var(--primario) / .12), transparent 34%), hsl(var(--fondo-marca))" }}>
      {menuAbierto && (
        <button className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setMenuAbierto(false)} aria-label="Cerrar menú" />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col border-r border-slate-100 bg-white/95 px-4 py-5 backdrop-blur-2xl transition-transform duration-300",
          esEscritorio || menuAbierto ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-2 pb-8 pt-1">
          <Marca />
          <button className={cn("rounded-xl p-2 text-slate-400 hover:bg-slate-100", esEscritorio && "hidden")} onClick={() => setMenuAbierto(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="space-y-1.5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Mi negocio</p>
          {enlaces.map(({ ruta, etiqueta, icono: Icono }) => (
            <NavLink
              key={ruta}
              to={ruta}
              onClick={() => setMenuAbierto(false)}
              className={({ isActive }) =>
                cn(
                  "group flex h-12 items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition",
                  isActive ? "bg-primario text-white shadow-lg shadow-primario/20" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                )
              }
            >
              <Icono className="h-[18px] w-[18px]" />
              <span>{etiqueta}</span>
              <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-0 transition group-hover:opacity-50" />
            </NavLink>
          ))}
        </nav>
        <div className="mt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Experiencia</p>
          <button
            onClick={() => {
              setPersonalizar(true);
              setMenuAbierto(false);
            }}
            className="flex h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Paintbrush className="h-[18px] w-[18px]" /> Personalizar marca
          </button>
          <NavLink
            to="/reservar"
            onClick={() => setMenuAbierto(false)}
            className="mt-1 flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Sparkles className="h-[18px] w-[18px]" /> Portal de reservas
          </NavLink>
        </div>
        <NavLink to="/acceso" className="mt-auto block rounded-2xl bg-slate-50 p-3.5 transition hover:bg-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">LA</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">Lucía Araya</p>
              <p className="truncate text-[11px] text-slate-400">Propietaria</p>
            </div>
            <LogOut className="h-4 w-4 text-slate-400" />
          </div>
        </NavLink>
      </aside>

      <div className={cn("min-w-0", esEscritorio && "pl-[252px]")}>
        <header className={cn("sticky top-0 z-20 flex items-center border-b border-slate-100/70 bg-[#F8F8FC]/85 backdrop-blur-2xl", esMovil ? "h-[68px] px-4" : "h-[82px] px-7 lg:px-9")}>
          {!esEscritorio && <button className="mr-3 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600" onClick={() => setMenuAbierto(true)}>
            <Menu className="h-5 w-5" />
          </button>}
          {esMovil && <div className="mr-3"><Marca compacta /></div>}
          <div className="min-w-0">
            <h1 className={cn("truncate font-display font-extrabold tracking-[-.03em] text-slate-950", esMovil ? "text-[17px]" : "text-2xl")}>{esMovil ? encabezado.titulo.replace(" del negocio", "") : encabezado.titulo}</h1>
            <p className="hidden text-xs text-muted-foreground sm:block">{encabezado.texto}</p>
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            {esMovil && (
              <NavLink to="/acceso" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600" aria-label="Cambiar de cuenta">
                <CircleUserRound className="h-[18px] w-[18px]" />
              </NavLink>
            )}
            <Button variante="contorno" className={cn("h-10 rounded-xl", (esMovil || esTableta) && "hidden")} asChild>
              <NavLink to="/reservar">Ver página pública</NavLink>
            </Button>
            <div className="relative">
              <button
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-primario/20 hover:text-primario"
                onClick={() => setNotificaciones(!notificaciones)}
                aria-label="Notificaciones"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
              </button>
              {notificaciones && (
                <div className="absolute right-0 top-12 w-[min(340px,calc(100vw-2rem))] animate-entrada rounded-2xl border border-slate-100 bg-white p-3 shadow-suave">
                  <div className="flex items-center justify-between px-2 py-2">
                    <p className="font-display text-sm font-bold">Notificaciones</p>
                    <span className="rounded-full bg-primario/10 px-2 py-0.5 text-[10px] font-bold text-primario">2 nuevas</span>
                  </div>
                  <div className="mt-1 space-y-1">
                    <div className="flex gap-3 rounded-xl bg-primario/5 p-3">
                      <span className="mt-1 h-2 w-2 shrink-0 animate-pulso-suave rounded-full bg-primario" />
                      <div><p className="text-xs font-bold">Nueva reserva confirmada</p><p className="mt-1 text-[11px] text-slate-500">Sofía reservó Limpieza facial para mañana.</p></div>
                    </div>
                    <div className="flex gap-3 rounded-xl p-3 hover:bg-slate-50">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                      <div><p className="text-xs font-bold">Nueva calificación de 5 estrellas</p><p className="mt-1 text-[11px] text-slate-500">“Excelente atención y puntualidad”.</p></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className={cn("items-center gap-2.5", esEscritorio ? "flex" : "hidden")}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">LA</div>
              <div className="hidden xl:block">
                <p className="text-xs font-bold leading-tight">{marca.nombre}</p>
                <p className="text-[10px] text-slate-400">Plan Beta</p>
              </div>
            </div>
          </div>
        </header>
        <main className={cn("mx-auto min-w-0 max-w-[1600px]", esMovil ? "px-3.5 pb-[calc(9rem+env(safe-area-inset-bottom))] pt-4" : "px-7 pb-10 pt-6 lg:px-9")}>
          <Outlet />
        </main>
      </div>
      {esMovil && (
        <nav className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-3 rounded-[1.4rem] border border-white/70 bg-slate-950/95 p-1.5 shadow-[0_18px_50px_rgba(15,18,35,.28)] backdrop-blur-2xl" aria-label="Navegación principal">
          {enlaces.map(({ ruta, etiqueta, icono: Icono }) => (
            <NavLink
              key={ruta}
              to={ruta}
              className={({ isActive }) => cn("flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-[1rem] text-[9px] font-bold text-white/45 transition", isActive && "bg-white text-slate-950 shadow-sm")}
            >
              <Icono className="h-[18px] w-[18px]" />
              <span>{etiqueta}</span>
            </NavLink>
          ))}
        </nav>
      )}
      <PersonalizarMarca abierto={personalizar} cerrar={() => setPersonalizar(false)} />
    </div>
  );
}

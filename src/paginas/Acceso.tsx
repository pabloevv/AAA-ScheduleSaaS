import { ArrowRight, BriefcaseBusiness, Check, KeyRound, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Marca } from "../components/Marca";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useSesion } from "../contextos/SesionContexto";
import { api } from "../lib/api";
import { cn } from "../lib/utilidades";

const perfiles = [
  { nombre: "Lucía", cargo: "Propietaria", correo: "lucia@nebula.demo", iniciales: "LA", color: "#111827" },
  { nombre: "Mateo", cargo: "Barbero senior", correo: "mateo@nebula.demo", iniciales: "MV", color: "#6759E8" },
  { nombre: "Valentina", cargo: "Estilista", correo: "valentina@nebula.demo", iniciales: "VM", color: "#E875A5" },
  { nombre: "Daniel", cargo: "Barbero", correo: "daniel@nebula.demo", iniciales: "DR", color: "#2DB6A3" },
];

export function Acceso() {
  const [correo, setCorreo] = useState("mateo@nebula.demo");
  const [pin, setPin] = useState("1234");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { iniciar } = useSesion();
  const navegar = useNavigate();

  const entrar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setError("");
    setEnviando(true);
    try {
      const resultado = await api.iniciarSesion(correo, pin);
      iniciar({ sesion: resultado.sesion, empleado: resultado.empleado });
      navegar(resultado.sesion.rol === "EMPLEADO" ? "/mi-panel" : "/panel");
    } catch (problema) {
      setError(problema instanceof Error ? problema.message : "No pudimos iniciar la sesión.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="relative min-h-[100dvh] min-w-0 overflow-hidden bg-[#F5F3EE] p-3 sm:grid sm:place-items-center sm:p-6">
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primario/15 blur-3xl" />
      <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-amber-200/25 blur-3xl" />
      <div className="relative mx-auto grid min-h-[calc(100dvh-1.5rem)] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-suave sm:min-h-0 lg:grid-cols-[1.05fr_.95fr]">
        <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 ruido-suave opacity-20" />
          <div className="absolute -right-20 top-16 h-72 w-72 rounded-full bg-primario/40 blur-3xl" />
          <div className="relative"><Marca invertida /></div>
          <div className="relative my-auto max-w-md py-16">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-white/65"><Sparkles className="h-3.5 w-3.5 text-amber-300" /> Un espacio para cada rol</span>
            <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.02] tracking-[-.05em]">Tu agenda.<br /><span className="text-white/45">Solo lo que te toca.</span></h1>
            <p className="mt-5 text-sm leading-7 text-white/55">Cada integrante entra con su propia cuenta, recibe sus citas asignadas y gestiona únicamente su horario.</p>
          </div>
          <div className="relative grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-white/5 p-4"><ShieldCheck className="mb-3 h-5 w-5 text-emerald-300" /><p className="font-bold">Datos aislados</p><p className="mt-1 text-[10px] text-white/40">Por negocio y empleado</p></div>
            <div className="rounded-2xl bg-white/5 p-4"><UsersRound className="mb-3 h-5 w-5 text-violet-300" /><p className="font-bold">Cuenta individual</p><p className="mt-1 text-[10px] text-white/40">Agenda y avisos propios</p></div>
          </div>
        </section>

        <section className="flex min-w-0 flex-col px-5 py-6 sm:px-10 sm:py-9 lg:px-12">
          <div className="flex items-center justify-between lg:hidden">
            <Marca />
            <Link to="/reservar" className="rounded-xl px-3 py-2 text-[10px] font-bold text-primario">Ir a reservas</Link>
          </div>
          <div className="my-auto py-8 sm:py-10">
            <div className="mb-7">
              <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-primario">Acceso del equipo</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-.045em] text-slate-950">Hola de nuevo</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">Selecciona un perfil de prueba o escribe tus credenciales.</p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-2.5">
              {perfiles.map((perfil) => (
                <button key={perfil.correo} type="button" onClick={() => setCorreo(perfil.correo)} className={cn("relative flex min-w-0 items-center gap-2.5 rounded-2xl border p-3 text-left transition", correo === perfil.correo ? "border-primario bg-primario/5 shadow-sm" : "border-slate-100 hover:bg-slate-50")}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-extrabold text-white" style={{ backgroundColor: perfil.color }}>{perfil.iniciales}</span>
                  <span className="min-w-0"><span className="block truncate text-xs font-extrabold text-slate-800">{perfil.nombre}</span><span className="block truncate text-[9px] text-slate-400">{perfil.cargo}</span></span>
                  {correo === perfil.correo && <Check className="absolute right-2 top-2 h-3 w-3 text-primario" />}
                </button>
              ))}
            </div>

            <form onSubmit={entrar} className="space-y-4">
              <label className="block space-y-2 text-xs font-bold text-slate-700">Correo de la cuenta<Input type="email" autoComplete="username" value={correo} onChange={(evento) => setCorreo(evento.target.value)} /></label>
              <label className="block space-y-2 text-xs font-bold text-slate-700">PIN de acceso<div className="relative"><KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" /><Input className="pl-10" type="password" inputMode="numeric" maxLength={4} autoComplete="current-password" value={pin} onChange={(evento) => setPin(evento.target.value.replace(/\D/g, ""))} /></div></label>
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[10px] font-semibold text-amber-700"><BriefcaseBusiness className="h-3.5 w-3.5 shrink-0" /> En esta demo, todos los perfiles usan el PIN 1234.</div>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600">{error}</p>}
              <Button type="submit" className="w-full" disabled={enviando}>{enviando ? "Ingresando…" : "Entrar a mi espacio"}<ArrowRight className="h-4 w-4" /></Button>
            </form>
          </div>
          <p className="text-center text-[9px] leading-relaxed text-slate-400">Demo aislada por rol · En producción el PIN se almacena como hash.</p>
        </section>
      </div>
    </main>
  );
}

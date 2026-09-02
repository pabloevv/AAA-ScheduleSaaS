import { cn } from "../lib/utilidades";

export function BanderaPais({ codigo, className }: { codigo: string; className?: string }) {
  const comun = cn("h-[18px] w-6 shrink-0 overflow-hidden rounded-[4px] border border-black/10 shadow-sm", className);

  if (codigo === "CR") return <svg viewBox="0 0 24 16" className={comun} aria-hidden="true"><path fill="#17408b" d="M0 0h24v3H0zM0 13h24v3H0z"/><path fill="#fff" d="M0 3h24v3H0zM0 10h24v3H0z"/><path fill="#ce1126" d="M0 6h24v4H0z"/></svg>;
  if (codigo === "MX") return <svg viewBox="0 0 24 16" className={comun} aria-hidden="true"><path fill="#006847" d="M0 0h8v16H0z"/><path fill="#fff" d="M8 0h8v16H8z"/><path fill="#ce1126" d="M16 0h8v16h-8z"/><circle cx="12" cy="8" r="1.5" fill="#8a6b2f"/></svg>;
  if (codigo === "CO") return <svg viewBox="0 0 24 16" className={comun} aria-hidden="true"><path fill="#fcd116" d="M0 0h24v8H0z"/><path fill="#003893" d="M0 8h24v4H0z"/><path fill="#ce1126" d="M0 12h24v4H0z"/></svg>;
  if (codigo === "PA") return <svg viewBox="0 0 24 16" className={comun} aria-hidden="true"><path fill="#fff" d="M0 0h24v16H0z"/><path fill="#d21034" d="M12 0h12v8H12z"/><path fill="#005293" d="M0 8h12v8H0z"/><circle cx="6" cy="4" r="1.35" fill="#005293"/><circle cx="18" cy="12" r="1.35" fill="#d21034"/></svg>;
  if (codigo === "GT") return <svg viewBox="0 0 24 16" className={comun} aria-hidden="true"><path fill="#4997d0" d="M0 0h8v16H0zM16 0h8v16h-8z"/><path fill="#fff" d="M8 0h8v16H8z"/><circle cx="12" cy="8" r="1.4" fill="#5a8f62"/></svg>;
  if (codigo === "US") return <svg viewBox="0 0 24 16" className={comun} aria-hidden="true"><path fill="#fff" d="M0 0h24v16H0z"/>{[0,4,8,12].map((y) => <path key={y} fill="#b22234" d={`M0 ${y}h24v2H0z`}/>) }<path fill="#3c3b6e" d="M0 0h10v8H0z"/><circle cx="2.5" cy="2" r=".55" fill="#fff"/><circle cx="5" cy="4" r=".55" fill="#fff"/><circle cx="7.5" cy="6" r=".55" fill="#fff"/></svg>;

  return <span className={cn(comun, "flex items-center justify-center bg-slate-100 text-[8px] font-bold text-slate-500")} aria-hidden="true">{codigo}</span>;
}

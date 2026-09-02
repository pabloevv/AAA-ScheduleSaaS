import type { MarcaPersonalizada } from "../config/temas";
import { cn } from "../lib/utilidades";
import { IconoMarca } from "./IconoMarca";

export function EmblemaMarca({ marca, className, iconoClassName }: { marca: MarcaPersonalizada; className?: string; iconoClassName?: string }) {
  return (
    <div
      className={cn("flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden", marca.mostrarFondoLogo && "shadow-lg", className)}
      style={{
        backgroundColor: marca.mostrarFondoLogo ? marca.colorFondoLogo : "transparent",
        borderRadius: `min(${marca.radioMarca}px, 16px)`,
        color: marca.mostrarFondoLogo ? "#ffffff" : marca.color,
      }}
    >
      {marca.logoImagen ? (
        <img src={marca.logoImagen} alt="" className="h-[82%] w-[82%] object-contain" />
      ) : marca.icono === "iniciales" ? (
        <span className={cn("font-display text-sm font-extrabold", iconoClassName)}>{marca.logo.slice(0, 2).toUpperCase()}</span>
      ) : (
        <IconoMarca icono={marca.icono} className={cn("h-5 w-5", iconoClassName)} />
      )}
    </div>
  );
}

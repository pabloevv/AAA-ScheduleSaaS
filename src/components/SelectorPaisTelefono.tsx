import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { PAISES_TELEFONO, obtenerPaisTelefono } from "../lib/telefono";
import { cn } from "../lib/utilidades";
import { BanderaPais } from "./BanderaPais";

export function SelectorPaisTelefono({ valor, alCambiar, className }: { valor: string; alCambiar: (pais: string) => void; className?: string }) {
  const pais = obtenerPaisTelefono(valor);

  return (
    <SelectPrimitive.Root value={valor} onValueChange={alCambiar}>
      <SelectPrimitive.Trigger
        className={cn("flex h-11 w-full min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-borde bg-white px-2.5 text-left outline-none transition focus:border-primario/50 focus:ring-4 focus:ring-primario/10", className)}
        aria-label={`País del teléfono: ${pais.nombre}`}
      >
        <BanderaPais codigo={pais.codigo} />
        <span className="min-w-0 flex-1 truncate text-[11px] font-extrabold text-slate-700">
          <span>{pais.codigo}</span> <span className="text-slate-500">{pais.indicativo}</span>
        </span>
        <SelectPrimitive.Icon asChild><ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={6} className="z-[90] min-w-[250px] overflow-hidden rounded-2xl border border-slate-100 bg-white p-1.5 shadow-suave data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <SelectPrimitive.Viewport>
            {PAISES_TELEFONO.map((opcion) => (
              <SelectPrimitive.Item
                key={opcion.codigo}
                value={opcion.codigo}
                textValue={`${opcion.nombre} ${opcion.indicativo}`}
                className="relative flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-xl px-3 pr-9 text-xs outline-none data-[highlighted]:bg-slate-50 data-[highlighted]:text-primario"
              >
                <BanderaPais codigo={opcion.codigo} />
                <SelectPrimitive.ItemText><span className="font-bold">{opcion.nombre}</span></SelectPrimitive.ItemText>
                <span className="ml-auto text-[10px] font-semibold text-slate-400">{opcion.indicativo}</span>
                <SelectPrimitive.ItemIndicator className="absolute right-3"><Check className="h-4 w-4 text-primario" /></SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

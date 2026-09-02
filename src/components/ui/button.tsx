import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utilidades";

const variantesBoton = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primario/40 disabled:pointer-events-none disabled:opacity-50 active:scale-[.98]",
  {
    variants: {
      variante: {
        principal: "bg-primario text-white shadow-lg shadow-primario/20 hover:brightness-105",
        secundario: "bg-secundario text-secundario-foreground hover:bg-secundario/75",
        contorno: "border border-borde bg-white text-texto hover:border-primario/30 hover:bg-primario/5",
        fantasma: "text-muted-foreground hover:bg-secundario hover:text-texto",
        peligro: "bg-red-50 text-red-600 hover:bg-red-100",
      },
      tamano: {
        normal: "h-11 px-5",
        pequeno: "h-9 rounded-lg px-3 text-xs",
        grande: "h-13 rounded-2xl px-7 text-base",
        icono: "h-10 w-10 p-0",
      },
    },
    defaultVariants: { variante: "principal", tamano: "normal" },
  },
);

export interface PropiedadesBoton
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof variantesBoton> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, PropiedadesBoton>(
  ({ className, variante, tamano, asChild = false, ...props }, ref) => {
    const Componente = asChild ? Slot : "button";
    return <Componente className={cn(variantesBoton({ variante, tamano }), className)} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

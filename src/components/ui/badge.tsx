import { cva, type VariantProps } from "class-variance-authority";
import type React from "react";
import { cn } from "../../lib/utilidades";

const variantes = cva("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold", {
  variants: {
    variante: {
      normal: "bg-primario/10 text-primario",
      exito: "bg-emerald-50 text-emerald-700",
      alerta: "bg-amber-50 text-amber-700",
      peligro: "bg-red-50 text-red-600",
      neutro: "bg-slate-100 text-slate-600",
    },
  },
  defaultVariants: { variante: "normal" },
});

export function Badge({
  className,
  variante,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof variantes>) {
  return <div className={cn(variantes({ variante }), className)} {...props} />;
}

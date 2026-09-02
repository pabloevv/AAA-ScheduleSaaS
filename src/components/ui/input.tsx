import * as React from "react";
import { cn } from "../../lib/utilidades";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-borde bg-white px-3.5 text-sm text-texto outline-none transition placeholder:text-muted-foreground/70 focus:border-primario/50 focus:ring-4 focus:ring-primario/10 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

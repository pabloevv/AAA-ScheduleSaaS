import { Sparkles } from "lucide-react";
import { cn } from "../lib/utilidades";
import { useMarca } from "../contextos/MarcaContexto";
import { IconoMarca } from "./IconoMarca";
import { EmblemaMarca } from "./EmblemaMarca";

export function Marca({ compacta = false, invertida = false }: { compacta?: boolean; invertida?: boolean }) {
  const { marca } = useMarca();
  return (
    <div className="flex items-center gap-3">
      <div className="relative shrink-0">
        <EmblemaMarca marca={marca} />
        {!marca.logoImagen && <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-white p-0.5 text-primario" />}
      </div>
      {!compacta && (
        <div>
          <div className={cn("font-display text-[17px] font-extrabold leading-tight", invertida ? "text-white" : "text-texto")}>
            {marca.nombre}
          </div>
          <div className={cn("text-[9px] font-bold uppercase tracking-[.24em]", invertida ? "text-white/50" : "text-muted-foreground")}>
            Reservas
          </div>
        </div>
      )}
    </div>
  );
}

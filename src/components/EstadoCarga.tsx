import { LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";

export function CargandoPagina({ texto = "Preparando tu espacio…" }: { texto?: string }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 text-muted-foreground">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-tarjeta">
        <LoaderCircle className="h-5 w-5 animate-spin text-primario" />
      </div>
      <p className="text-sm font-medium">{texto}</p>
    </div>
  );
}

export function ErrorPagina({ mensaje, reintentar }: { mensaje: string; reintentar: () => void }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 text-center">
      <div>
        <h2 className="font-display text-xl font-bold">No pudimos cargar esta vista</h2>
        <p className="mt-1 text-sm text-muted-foreground">{mensaje}</p>
      </div>
      <Button variante="contorno" onClick={reintentar}>
        <RefreshCw className="h-4 w-4" /> Reintentar
      </Button>
    </div>
  );
}

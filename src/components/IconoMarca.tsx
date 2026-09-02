import { CarFront, Droplets, Flower2, Scissors, Sparkles } from "lucide-react";
import type { IconoMarcaId } from "../config/temas";

const iconos = {
  tijeras: Scissors,
  flor: Flower2,
  auto: CarFront,
  gotas: Droplets,
  destello: Sparkles,
};

export function IconoMarca({ icono, className }: { icono: IconoMarcaId; className?: string }) {
  if (icono === "iniciales") return null;
  const Icono = iconos[icono];
  return <Icono className={className} strokeWidth={1.9} />;
}

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MARCA_INICIAL, type MarcaPersonalizada } from "../config/temas";

const hexadecimalAHsl = (hexadecimal: string) => {
  const r = parseInt(hexadecimal.slice(1, 3), 16) / 255;
  const g = parseInt(hexadecimal.slice(3, 5), 16) / 255;
  const b = parseInt(hexadecimal.slice(5, 7), 16) / 255;
  const maximo = Math.max(r, g, b);
  const minimo = Math.min(r, g, b);
  let tono = 0;
  let saturacion = 0;
  const luminosidad = (maximo + minimo) / 2;
  if (maximo !== minimo) {
    const diferencia = maximo - minimo;
    saturacion = luminosidad > 0.5 ? diferencia / (2 - maximo - minimo) : diferencia / (maximo + minimo);
    switch (maximo) {
      case r: tono = (g - b) / diferencia + (g < b ? 6 : 0); break;
      case g: tono = (b - r) / diferencia + 2; break;
      default: tono = (r - g) / diferencia + 4;
    }
    tono /= 6;
  }
  return `${Math.round(tono * 360)} ${Math.round(saturacion * 100)}% ${Math.round(luminosidad * 100)}%`;
};

const ContextoMarca = createContext<{
  marca: MarcaPersonalizada;
  actualizar: (marca: MarcaPersonalizada) => void;
}>({ marca: MARCA_INICIAL, actualizar: () => undefined });

export function ProveedorMarca({ children }: { children: ReactNode }) {
  const [marca, setMarca] = useState<MarcaPersonalizada>(() => {
    const guardada = localStorage.getItem("nebula:marca");
    if (!guardada) return MARCA_INICIAL;
    try {
      return { ...MARCA_INICIAL, ...JSON.parse(guardada) };
    } catch {
      return MARCA_INICIAL;
    }
  });

  useEffect(() => {
    document.documentElement.style.setProperty("--primario", hexadecimalAHsl(marca.color));
    document.documentElement.style.setProperty("--marca-secundaria", hexadecimalAHsl(marca.colorSecundario));
    document.documentElement.style.setProperty("--fondo-marca", hexadecimalAHsl(marca.colorFondo));
    document.documentElement.style.setProperty("--radio-marca", `${marca.radioMarca}px`);
    document.documentElement.dataset.estiloMarca = marca.estiloVisual;
    localStorage.setItem("nebula:marca", JSON.stringify(marca));
  }, [marca]);

  const valor = useMemo(() => ({ marca, actualizar: setMarca }), [marca]);
  return <ContextoMarca.Provider value={valor}>{children}</ContextoMarca.Provider>;
}

export const useMarca = () => useContext(ContextoMarca);

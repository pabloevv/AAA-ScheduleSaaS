import { useEffect, useState } from "react";

export type TipoDispositivo = "movil" | "tableta" | "escritorio";

interface EstadoDispositivo {
  tipo: TipoDispositivo;
  esMovil: boolean;
  esTableta: boolean;
  esEscritorio: boolean;
  esTactil: boolean;
  orientacion: "vertical" | "horizontal";
}

const detectar = (): EstadoDispositivo => {
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  const esTactil = window.matchMedia("(any-pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  const ladoCorto = Math.min(window.screen.width, window.screen.height);
  const pareceTelefono = ancho < 700 || (esTactil && ladoCorto < 700);
  const pareceTableta = !pareceTelefono && (ancho < 1180 || esTactil);
  const tipo: TipoDispositivo = pareceTelefono ? "movil" : pareceTableta ? "tableta" : "escritorio";
  return {
    tipo,
    esMovil: tipo === "movil",
    esTableta: tipo === "tableta",
    esEscritorio: tipo === "escritorio",
    esTactil,
    orientacion: alto >= ancho ? "vertical" : "horizontal",
  };
};

export function useDispositivo() {
  const [estado, setEstado] = useState<EstadoDispositivo>(() => detectar());

  useEffect(() => {
    const actualizar = () => setEstado(detectar());
    const consultaPuntero = window.matchMedia("(any-pointer: coarse)");
    window.addEventListener("resize", actualizar, { passive: true });
    window.addEventListener("orientationchange", actualizar);
    consultaPuntero.addEventListener("change", actualizar);
    return () => {
      window.removeEventListener("resize", actualizar);
      window.removeEventListener("orientationchange", actualizar);
      consultaPuntero.removeEventListener("change", actualizar);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.dispositivo = estado.tipo;
    document.documentElement.dataset.entrada = estado.esTactil ? "tactil" : "precisa";
  }, [estado]);

  return estado;
}

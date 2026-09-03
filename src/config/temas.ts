export type IconoMarcaId = "iniciales" | "tijeras" | "flor" | "auto" | "gotas" | "destello";
export type EstiloVisual = "editorial" | "organico" | "tecnico" | "glam";

export interface MarcaPersonalizada {
  temaId: string;
  nombre: string;
  tipoNegocio: string;
  logo: string;
  logoImagen: string;
  icono: IconoMarcaId;
  mostrarFondoLogo: boolean;
  colorFondoLogo: string;
  color: string;
  colorSecundario: string;
  colorFondo: string;
  radioMarca: number;
  estiloVisual: EstiloVisual;
  fondoReservas: string;
  mostrarImagenFondo: boolean;
  intensidadFondo: number;
  posicionFondo: "izquierda" | "centro" | "derecha";
  lemaPrincipal: string;
  lemaDestacado: string;
  descripcion: string;
  direccion: string;
  telefono: string;
  paso1Etiqueta: string;
  paso1Titulo: string;
  paso1Descripcion: string;
}

export interface TemaPredefinido {
  id: string;
  nombre: string;
  descripcion: string;
  etiqueta: string;
  valores: Omit<MarcaPersonalizada, "nombre" | "logo" | "logoImagen" | "direccion" | "telefono">;
}

export const TEMAS_PREDEFINIDOS: TemaPredefinido[] = [
  {
    id: "barberia-editorial",
    nombre: "Carbón editorial",
    descripcion: "Oscuro, sobrio y artesanal.",
    etiqueta: "Barbería",
    valores: {
      temaId: "barberia-editorial",
      tipoNegocio: "Barbería & cuidado",
      icono: "tijeras",
      mostrarFondoLogo: true,
      colorFondoLogo: "#B7793D",
      color: "#B7793D",
      colorSecundario: "#28231F",
      colorFondo: "#F6F2ED",
      radioMarca: 18,
      estiloVisual: "editorial",
      fondoReservas: "/fondos/barberia-editorial.webp",
      mostrarImagenFondo: true,
      intensidadFondo: 58,
      posicionFondo: "izquierda",
      lemaPrincipal: "Tu momento.",
      lemaDestacado: "A tu manera.",
      descripcion: "Precisión, estilo y una experiencia reservada para ti.",
      paso1Etiqueta: "Comencemos",
      paso1Titulo: "¿Qué te gustaría reservar?",
      paso1Descripcion: "Selecciona el servicio ideal para ti.",
    },
  },
  {
    id: "spa-natural",
    nombre: "Calma natural",
    descripcion: "Luminoso, orgánico y sereno.",
    etiqueta: "Spa & wellness",
    valores: {
      temaId: "spa-natural",
      tipoNegocio: "Spa & bienestar",
      icono: "flor",
      mostrarFondoLogo: true,
      colorFondoLogo: "#567A68",
      color: "#567A68",
      colorSecundario: "#B58C62",
      colorFondo: "#F6F2EA",
      radioMarca: 30,
      estiloVisual: "organico",
      fondoReservas: "/fondos/spa-natural.webp",
      mostrarImagenFondo: true,
      intensidadFondo: 46,
      posicionFondo: "izquierda",
      lemaPrincipal: "Respira profundo.",
      lemaDestacado: "Este momento es tuyo.",
      descripcion: "Reserva una pausa diseñada para devolverte el equilibrio.",
      paso1Etiqueta: "Comencemos",
      paso1Titulo: "¿Qué te gustaría reservar?",
      paso1Descripcion: "Selecciona el servicio ideal para ti.",
    },
  },
  {
    id: "autolavado-nocturno",
    nombre: "Azul precisión",
    descripcion: "Tecnológico, limpio y dinámico.",
    etiqueta: "Lavado de autos",
    valores: {
      temaId: "autolavado-nocturno",
      tipoNegocio: "Lavado & detailing",
      icono: "auto",
      mostrarFondoLogo: true,
      colorFondoLogo: "#00A9D6",
      color: "#00A9D6",
      colorSecundario: "#142D3A",
      colorFondo: "#F1F7FA",
      radioMarca: 14,
      estiloVisual: "tecnico",
      fondoReservas: "/fondos/autolavado-nocturno.webp",
      mostrarImagenFondo: true,
      intensidadFondo: 48,
      posicionFondo: "izquierda",
      lemaPrincipal: "Impecable.",
      lemaDestacado: "Sin esperar de más.",
      descripcion: "Elige el servicio y deja tu vehículo en manos expertas.",
      paso1Etiqueta: "Comencemos",
      paso1Titulo: "¿Qué te gustaría reservar?",
      paso1Descripcion: "Selecciona el servicio ideal para ti.",
    },
  },
  {
    id: "salon-rosa",
    nombre: "Rosa atelier",
    descripcion: "Cálido, expresivo y elegante.",
    etiqueta: "Salón de belleza",
    valores: {
      temaId: "salon-rosa",
      tipoNegocio: "Salón & belleza",
      icono: "destello",
      mostrarFondoLogo: true,
      colorFondoLogo: "#A94668",
      color: "#A94668",
      colorSecundario: "#6A3344",
      colorFondo: "#FBF3F3",
      radioMarca: 24,
      estiloVisual: "glam",
      fondoReservas: "/fondos/salon-rosa.webp",
      mostrarImagenFondo: true,
      intensidadFondo: 42,
      posicionFondo: "izquierda",
      lemaPrincipal: "Tu esencia.",
      lemaDestacado: "En su mejor versión.",
      descripcion: "Encuentra el servicio y el momento perfectos para ti.",
      paso1Etiqueta: "Comencemos",
      paso1Titulo: "¿Qué te gustaría reservar?",
      paso1Descripcion: "Selecciona el servicio ideal para ti.",
    },
  },
];

export const MARCA_INICIAL: MarcaPersonalizada = {
  ...TEMAS_PREDEFINIDOS[0].valores,
  nombre: "Nébula Studio",
  logo: "N",
  logoImagen: "",
  direccion: "Barrio Escalante, San José",
  telefono: "+506 2222-0184",
};

export interface PaisTelefono {
  codigo: string;
  nombre: string;
  bandera: string;
  indicativo: string;
  longitud: number;
  grupos: number[];
  ejemplo: string;
}

export const PAISES_TELEFONO: PaisTelefono[] = [
  { codigo: "CR", nombre: "Costa Rica", bandera: "🇨🇷", indicativo: "+506", longitud: 8, grupos: [4, 4], ejemplo: "8560-7918" },
  { codigo: "MX", nombre: "México", bandera: "🇲🇽", indicativo: "+52", longitud: 10, grupos: [2, 4, 4], ejemplo: "55 1234-5678" },
  { codigo: "CO", nombre: "Colombia", bandera: "🇨🇴", indicativo: "+57", longitud: 10, grupos: [3, 3, 4], ejemplo: "300 123-4567" },
  { codigo: "PA", nombre: "Panamá", bandera: "🇵🇦", indicativo: "+507", longitud: 8, grupos: [4, 4], ejemplo: "6123-4567" },
  { codigo: "GT", nombre: "Guatemala", bandera: "🇬🇹", indicativo: "+502", longitud: 8, grupos: [4, 4], ejemplo: "5555-1234" },
  { codigo: "US", nombre: "Estados Unidos", bandera: "🇺🇸", indicativo: "+1", longitud: 10, grupos: [3, 3, 4], ejemplo: "305 555-0198" },
];

export const obtenerPaisTelefono = (codigo: string) =>
  PAISES_TELEFONO.find((pais) => pais.codigo === codigo) ?? PAISES_TELEFONO[0];

export const soloDigitosTelefono = (valor: string, codigoPais: string) => {
  const pais = obtenerPaisTelefono(codigoPais);
  return valor.replace(/\D/g, "").slice(0, pais.longitud);
};

export const formatearTelefonoLocal = (valor: string, codigoPais: string) => {
  const pais = obtenerPaisTelefono(codigoPais);
  const digitos = soloDigitosTelefono(valor, codigoPais);
  let cursor = 0;
  const partes = pais.grupos.flatMap((tamano, indice) => {
    const parte = digitos.slice(cursor, cursor + tamano);
    cursor += tamano;
    if (!parte) return [];
    const separador = indice === 0 ? "" : indice === pais.grupos.length - 1 ? "-" : " ";
    return [`${separador}${parte}`];
  });
  return partes.join("");
};

export const telefonoCompleto = (valor: string, codigoPais: string) => {
  const pais = obtenerPaisTelefono(codigoPais);
  const digitos = soloDigitosTelefono(valor, codigoPais);
  return `(${pais.indicativo}) ${digitos}`;
};

export const telefonoEsValido = (valor: string, codigoPais: string) => {
  const pais = obtenerPaisTelefono(codigoPais);
  return soloDigitosTelefono(valor, codigoPais).length === pais.longitud;
};

export const formatearTelefonoGuardado = (valor: string) => {
  const coincidencia = valor.match(/^\((\+\d+)\)\s*(\d+)$/);
  if (!coincidencia) return valor;
  const pais = PAISES_TELEFONO.find((elemento) => elemento.indicativo === coincidencia[1]);
  return pais ? `(${pais.indicativo}) ${formatearTelefonoLocal(coincidencia[2], pais.codigo)}` : valor;
};

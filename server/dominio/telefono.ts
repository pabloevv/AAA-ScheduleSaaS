const PAISES: Record<string, { indicativo: string; longitud: number }> = {
  CR: { indicativo: "+506", longitud: 8 },
  MX: { indicativo: "+52", longitud: 10 },
  CO: { indicativo: "+57", longitud: 10 },
  PA: { indicativo: "+507", longitud: 8 },
  GT: { indicativo: "+502", longitud: 8 },
  US: { indicativo: "+1", longitud: 10 },
};

export const normalizarTelefono = (codigoPais: unknown, valor: unknown) => {
  const pais = PAISES[String(codigoPais ?? "")];
  const digitos = String(valor ?? "").replace(/\D/g, "");
  if (!pais || digitos.length !== pais.longitud) return null;
  return `(${pais.indicativo}) ${digitos}`;
};

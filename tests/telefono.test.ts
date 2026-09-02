import { describe, expect, it } from "vitest";
import { normalizarTelefono } from "../server/dominio/telefono.js";
import { formatearTelefonoLocal, telefonoCompleto, telefonoEsValido } from "../src/lib/telefono";

describe("normalización de teléfonos", () => {
  it("separa automáticamente un número de Costa Rica en el frontend", () => {
    expect(formatearTelefonoLocal("85607918", "CR")).toBe("8560-7918");
    expect(telefonoEsValido("8560-7918", "CR")).toBe(true);
  });

  it("conserva país y solo dígitos en el formato canónico", () => {
    expect(telefonoCompleto("8560-7918", "CR")).toBe("(+506) 85607918");
    expect(normalizarTelefono("CR", "8560-7918")).toBe("(+506) 85607918");
  });

  it("rechaza números con una longitud incorrecta", () => {
    expect(normalizarTelefono("CR", "8560-791")).toBeNull();
    expect(normalizarTelefono("ZZ", "85607918")).toBeNull();
  });
});

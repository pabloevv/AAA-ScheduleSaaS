import { addMinutes } from "date-fns";
import { describe, expect, it } from "vitest";
import { RepositorioEnMemoria } from "../server/datos/repositorio-en-memoria.js";
import { elegirEmpleado, evaluarEmpleados } from "../server/dominio/agenda.js";
import type { Cita } from "../server/dominio/tipos.js";

const proximoLunes = () => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + ((8 - fecha.getDay()) % 7 || 7));
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

const intervalo = (hora: string, duracion = 30) => {
  const inicio = new Date(`${proximoLunes()}T${hora}:00-06:00`);
  return { inicio, fin: addMinutes(inicio, duracion) };
};

describe("autoasignación inteligente", () => {
  it("descarta a quien no tiene la habilidad del servicio", () => {
    const repositorio = new RepositorioEnMemoria();
    const { inicio, fin } = intervalo("10:00", 60);
    const evaluacion = evaluarEmpleados(repositorio, "tenant_nebula", "srv_facial", inicio, fin, "emp_mateo")[0];
    expect(evaluacion.elegible).toBe(false);
    expect(evaluacion.motivo).toContain("habilitado");
  });

  it("descarta una franja que toca la pausa laboral", () => {
    const repositorio = new RepositorioEnMemoria();
    const { inicio, fin } = intervalo("13:00", 30);
    const evaluaciones = evaluarEmpleados(repositorio, "tenant_nebula", "srv_corte", inicio, fin);
    expect(evaluaciones.every((evaluacion) => !evaluacion.elegible)).toBe(true);
    expect(evaluaciones[0].motivo).toContain("pausa");
  });

  it("descarta intervalos superpuestos pero permite citas contiguas", () => {
    const repositorio = new RepositorioEnMemoria();
    const ocupada = intervalo("10:00", 45);
    const cita: Cita = {
      id: "cita_prueba",
      tenantId: "tenant_nebula",
      clienteId: "cli_sofia",
      servicioId: "srv_corte",
      empleadoId: "emp_mateo",
      inicio: ocupada.inicio.toISOString(),
      fin: ocupada.fin.toISOString(),
      estado: "CONFIRMADA",
      notas: "",
      creadaEn: new Date().toISOString(),
    };
    repositorio.guardarCita(cita);

    const superpuesta = intervalo("10:30", 30);
    const evaluacionSuperpuesta = evaluarEmpleados(repositorio, "tenant_nebula", "srv_corte", superpuesta.inicio, superpuesta.fin, "emp_mateo")[0];
    expect(evaluacionSuperpuesta.elegible).toBe(false);
    expect(evaluacionSuperpuesta.motivo).toContain("cita");

    const contigua = intervalo("10:45", 30);
    const evaluacionContigua = evaluarEmpleados(repositorio, "tenant_nebula", "srv_corte", contigua.inicio, contigua.fin, "emp_mateo")[0];
    expect(evaluacionContigua.elegible).toBe(true);
  });

  it("balancea por cantidad de citas y luego por minutos", () => {
    const repositorio = new RepositorioEnMemoria();
    const ocupada = intervalo("09:00", 30);
    repositorio.guardarCita({
      id: "cita_carga",
      tenantId: "tenant_nebula",
      clienteId: "cli_sofia",
      servicioId: "srv_barba",
      empleadoId: "emp_daniel",
      inicio: ocupada.inicio.toISOString(),
      fin: ocupada.fin.toISOString(),
      estado: "CONFIRMADA",
      notas: "",
      creadaEn: new Date().toISOString(),
    });
    const libre = intervalo("11:00", 30);
    const elegido = elegirEmpleado(evaluarEmpleados(repositorio, "tenant_nebula", "srv_corte", libre.inicio, libre.fin));
    expect(elegido?.empleado.id).not.toBe("emp_daniel");
    expect(elegido?.citasDelDia).toBe(0);
  });

  it("usa un desempate estable por identificador cuando la carga es igual", () => {
    const repositorio = new RepositorioEnMemoria();
    const { inicio, fin } = intervalo("11:00", 30);
    const elegido = elegirEmpleado(evaluarEmpleados(repositorio, "tenant_nebula", "srv_corte", inicio, fin));
    expect(elegido?.empleado.id).toBe("emp_daniel");
  });
});

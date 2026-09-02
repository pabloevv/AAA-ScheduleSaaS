import { describe, expect, it } from "vitest";
import { autenticarCuenta, resolverSesion } from "../server/datos/cuentas.js";
import { RepositorioEnMemoria } from "../server/datos/repositorio-en-memoria.js";
import { construirResumenEmpleado } from "../server/dominio/empleado.js";

describe("cuentas y aislamiento del empleado", () => {
  it("crea una sesión individual ligada al empleado desde el servidor", () => {
    const sesion = autenticarCuenta("mateo@nebula.demo", "1234");
    expect(sesion?.rol).toBe("EMPLEADO");
    expect(sesion?.empleadoId).toBe("emp_mateo");
    expect(resolverSesion(sesion?.token ?? "")?.empleadoId).toBe("emp_mateo");
  });

  it("no autentica un PIN incorrecto ni un token inventado", () => {
    expect(autenticarCuenta("mateo@nebula.demo", "9999")).toBeNull();
    expect(resolverSesion("sesion_demo_emp_daniel")).toBeNull();
  });

  it("Mateo recibe solamente sus citas, métricas y notificaciones", () => {
    const repositorio = new RepositorioEnMemoria();
    const resumen = construirResumenEmpleado(repositorio, "tenant_nebula", "emp_mateo");
    expect(resumen).not.toBeNull();
    expect(resumen?.citas.length).toBeGreaterThan(0);
    expect(resumen?.citas.every((cita) => cita.empleadoId === "emp_mateo")).toBe(true);
    expect(resumen?.notificaciones.every((aviso) => resumen.citas.some((cita) => cita.id === aviso.citaId))).toBe(true);
  });

  it("una sesión de Daniel nunca devuelve citas de Mateo o Valentina", () => {
    const repositorio = new RepositorioEnMemoria();
    const resumen = construirResumenEmpleado(repositorio, "tenant_nebula", "emp_daniel");
    expect(resumen?.citas.every((cita) => cita.empleadoId === "emp_daniel")).toBe(true);
    expect(resumen?.horario?.empleadoId).toBe("emp_daniel");
  });

  it("no puede cruzar a un empleado ajeno al tenant", () => {
    const repositorio = new RepositorioEnMemoria();
    expect(construirResumenEmpleado(repositorio, "tenant_inexistente", "emp_mateo")).toBeNull();
  });
});

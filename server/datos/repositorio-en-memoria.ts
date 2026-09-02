import { ausencias, citas, clientes, empleados, horarios, servicios, tenant } from "./semillas.js";
import type {
  Cita,
  Cliente,
  HorarioEmpleado,
  NuevaCita,
} from "../dominio/tipos.js";

export class RepositorioEnMemoria {
  private citas = structuredClone(citas);
  private clientes = structuredClone(clientes);
  private horarios = structuredClone(horarios);

  obtenerTenantPorSlug(slug: string) {
    return tenant.slug === slug ? structuredClone(tenant) : null;
  }

  obtenerTenant(tenantId: string) {
    return tenant.id === tenantId ? structuredClone(tenant) : null;
  }

  listarServicios(tenantId: string) {
    return structuredClone(servicios.filter((servicio) => servicio.tenantId === tenantId && servicio.activo));
  }

  buscarServicio(tenantId: string, id: string) {
    return structuredClone(servicios.find((servicio) => servicio.tenantId === tenantId && servicio.id === id));
  }

  listarEmpleados(tenantId: string) {
    return structuredClone(empleados.filter((empleado) => empleado.tenantId === tenantId && empleado.activo));
  }

  buscarEmpleado(tenantId: string, id: string) {
    return structuredClone(empleados.find((empleado) => empleado.tenantId === tenantId && empleado.id === id));
  }

  listarHorarios(tenantId: string) {
    return structuredClone(this.horarios.filter((horario) => horario.tenantId === tenantId));
  }

  buscarHorario(tenantId: string, empleadoId: string) {
    return structuredClone(
      this.horarios.find((horario) => horario.tenantId === tenantId && horario.empleadoId === empleadoId),
    );
  }

  actualizarHorario(tenantId: string, empleadoId: string, horario: HorarioEmpleado) {
    const indice = this.horarios.findIndex(
      (elemento) => elemento.tenantId === tenantId && elemento.empleadoId === empleadoId,
    );
    if (indice < 0) return null;
    this.horarios[indice] = { ...structuredClone(horario), tenantId, empleadoId };
    return structuredClone(this.horarios[indice]);
  }

  listarAusencias(tenantId: string) {
    return structuredClone(ausencias.filter((ausencia) => ausencia.tenantId === tenantId));
  }

  listarCitas(tenantId: string) {
    return structuredClone(this.citas.filter((cita) => cita.tenantId === tenantId));
  }

  buscarCita(tenantId: string, id: string) {
    return structuredClone(this.citas.find((cita) => cita.tenantId === tenantId && cita.id === id));
  }

  listarCitasCliente(tenantId: string, clienteId: string) {
    return structuredClone(
      this.citas.filter((cita) => cita.tenantId === tenantId && cita.clienteId === clienteId),
    );
  }

  buscarClientePorTelefono(tenantId: string, telefono: string) {
    return structuredClone(
      this.clientes.find((cliente) => cliente.tenantId === tenantId && cliente.telefono === telefono),
    );
  }

  buscarCliente(tenantId: string, id: string) {
    return structuredClone(this.clientes.find((cliente) => cliente.tenantId === tenantId && cliente.id === id));
  }

  guardarCliente(tenantId: string, datos: NuevaCita["cliente"]) {
    const existente = this.buscarClientePorTelefono(tenantId, datos.telefono);
    if (existente) return existente;
    const cliente: Cliente = {
      id: `cli_${Date.now()}`,
      tenantId,
      ...datos,
      bloqueadoHasta: null,
    };
    this.clientes.push(cliente);
    return structuredClone(cliente);
  }

  guardarCita(cita: Cita) {
    this.citas.push(structuredClone(cita));
    return structuredClone(cita);
  }

  actualizarCita(cita: Cita) {
    const indice = this.citas.findIndex(
      (elemento) => elemento.tenantId === cita.tenantId && elemento.id === cita.id,
    );
    if (indice < 0) return null;
    this.citas[indice] = structuredClone(cita);
    return structuredClone(cita);
  }

  actualizarCliente(cliente: Cliente) {
    const indice = this.clientes.findIndex(
      (elemento) => elemento.tenantId === cliente.tenantId && elemento.id === cliente.id,
    );
    if (indice < 0) return null;
    this.clientes[indice] = structuredClone(cliente);
    return structuredClone(cliente);
  }
}

export const repositorio = new RepositorioEnMemoria();

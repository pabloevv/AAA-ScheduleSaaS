export type EstadoCita = "PENDIENTE" | "CONFIRMADA" | "COMPLETADA" | "CANCELADA";
export type RolCuenta = "PROPIETARIO" | "ADMINISTRADOR" | "EMPLEADO";

export interface CuentaUsuario {
  id: string;
  tenantId: string;
  correo: string;
  pin: string;
  nombre: string;
  rol: RolCuenta;
  empleadoId?: string;
  activa: boolean;
}

export interface SesionDemo {
  token: string;
  tenantId: string;
  cuentaId: string;
  correo: string;
  nombre: string;
  rol: RolCuenta;
  empleadoId?: string;
}

export interface Tenant {
  id: string;
  slug: string;
  nombre: string;
  tipoNegocio: string;
  zonaHoraria: string;
  moneda: string;
  colorMarca: string;
  logoTexto: string;
  logoUrl: string | null;
  colorFondoLogo: string;
  fondoLogoTransparente: boolean;
  direccion: string;
  telefono: string;
  politicaCancelacionHoras: number;
  maxCancelacionesMes: number;
  diasBloqueo: number;
}

export interface Servicio {
  id: string;
  tenantId: string;
  nombre: string;
  descripcion: string;
  duracionMinutos: number;
  precio: number;
  color: string;
  icono: "tijeras" | "barba" | "brillo" | "combo";
  activo: boolean;
}

export interface Empleado {
  id: string;
  tenantId: string;
  nombre: string;
  iniciales: string;
  cargo: string;
  color: string;
  activo: boolean;
  servicioIds: string[];
}

export interface IntervaloHora {
  inicio: string;
  fin: string;
}

export interface HorarioDia {
  diaSemana: number;
  activo: boolean;
  jornadas: IntervaloHora[];
  pausas: IntervaloHora[];
}

export interface HorarioEmpleado {
  tenantId: string;
  empleadoId: string;
  zonaHoraria: string;
  dias: HorarioDia[];
}

export interface Ausencia {
  id: string;
  tenantId: string;
  empleadoId: string;
  inicio: string;
  fin: string;
  motivo: string;
}

export interface Cliente {
  id: string;
  tenantId: string;
  nombre: string;
  paisTelefono: string;
  telefono: string;
  correo: string;
  bloqueadoHasta: string | null;
}

export interface Cancelacion {
  momento: string;
  motivo: string;
  actor: "CLIENTE" | "EMPLEADO" | "ADMINISTRADOR";
}

export interface Calificacion {
  estrellas: number;
  comentario: string;
  creadaEn: string;
}

export interface Cita {
  id: string;
  tenantId: string;
  clienteId: string;
  servicioId: string;
  empleadoId: string;
  inicio: string;
  fin: string;
  estado: EstadoCita;
  notas: string;
  creadaEn: string;
  cancelacion?: Cancelacion;
  calificacion?: Calificacion;
}

export interface FranjaDisponible {
  inicio: string;
  fin: string;
  hora: string;
  empleadoId: string;
  empleadoNombre: string;
  disponibles: number;
}

export interface NuevaCita {
  servicioId: string;
  empleadoId?: string;
  inicio: string;
  cliente: Pick<Cliente, "nombre" | "paisTelefono" | "telefono" | "correo">;
  notas?: string;
}

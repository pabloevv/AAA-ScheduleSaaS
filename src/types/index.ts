export type EstadoCita = "PENDIENTE" | "CONFIRMADA" | "COMPLETADA" | "CANCELADA";
export type RolCuenta = "PROPIETARIO" | "ADMINISTRADOR" | "EMPLEADO";

export interface Sesion {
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
  reservas?: number;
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
  completadas?: number;
  calificacion?: number;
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
  cancelacion?: { momento: string; motivo: string; actor: string };
  calificacion?: { estrellas: number; comentario: string; creadaEn: string };
  cliente: Cliente;
  servicio: Servicio;
  empleado: Empleado;
}

export interface HorarioDia {
  diaSemana: number;
  activo: boolean;
  jornadas: { inicio: string; fin: string }[];
  pausas: { inicio: string; fin: string }[];
}

export interface HorarioEmpleado {
  tenantId: string;
  empleadoId: string;
  zonaHoraria: string;
  dias: HorarioDia[];
}

export interface FranjaDisponible {
  inicio: string;
  fin: string;
  hora: string;
  empleadoId: string;
  empleadoNombre: string;
  disponibles: number;
}

export interface Metricas {
  volumen: { dia: number; semana: number; mes: number };
  ingresosMes: number;
  ranking: Empleado[];
  serviciosPopulares: Servicio[];
  actividadSemanal: { fecha: string; cantidad: number }[];
  proximas: number;
}

export interface ResumenAdmin {
  tenant: Tenant;
  metricas: Metricas;
  citas: Cita[];
  servicios: Servicio[];
  empleados: Empleado[];
}

export interface NotificacionEmpleado {
  id: string;
  citaId: string;
  titulo: string;
  mensaje: string;
  creadaEn: string;
  inicio?: string;
  leida: boolean;
}

export interface ResumenEmpleado {
  tenant: Tenant;
  empleado: Empleado;
  horario: HorarioEmpleado;
  citas: Cita[];
  metricas: {
    hoy: number;
    proximas: number;
    completadasMes: number;
    calificacionPromedio: number;
  };
  notificaciones: NotificacionEmpleado[];
}

import type {
  Cita,
  Empleado,
  FranjaDisponible,
  HorarioEmpleado,
  ResumenEmpleado,
  ResumenAdmin,
  Sesion,
  Servicio,
  Tenant,
} from "../types";

const solicitar = async <T>(ruta: string, opciones?: RequestInit): Promise<T> => {
  const respuesta = await fetch(ruta, {
    headers: { "Content-Type": "application/json", ...opciones?.headers },
    ...opciones,
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.mensaje ?? "No pudimos completar la solicitud.");
  return datos;
};

export const api = {
  obtenerConfiguracion: () =>
    solicitar<{ tenant: Tenant; servicios: Servicio[]; empleados: Empleado[] }>(
      "/api/publico/nebula-studio/configuracion",
    ),
  obtenerDisponibilidad: (servicioId: string, fecha: string, empleadoId?: string) => {
    const parametros = new URLSearchParams({ servicioId, fecha });
    if (empleadoId) parametros.set("empleadoId", empleadoId);
    return solicitar<FranjaDisponible[]>(`/api/publico/nebula-studio/disponibilidad?${parametros}`);
  },
  crearCita: (datos: {
    servicioId: string;
    empleadoId?: string;
    inicio: string;
    cliente: { nombre: string; paisTelefono: string; telefono: string; correo: string };
    notas: string;
  }) =>
    solicitar<{ cita: Cita; empleado: Empleado }>("/api/publico/nebula-studio/citas", {
      method: "POST",
      body: JSON.stringify(datos),
    }),
  obtenerMisCitas: (paisTelefono: string, telefono: string) =>
    solicitar<{ cliente: Cita["cliente"] | null; citas: Cita[] }>(
      `/api/publico/nebula-studio/mis-citas?paisTelefono=${encodeURIComponent(paisTelefono)}&telefono=${encodeURIComponent(telefono)}`,
    ),
  cancelarCita: (id: string, paisTelefono: string, telefono: string, motivo: string) =>
    solicitar<{ mensaje: string; bloqueadoHasta: string | null }>(
      `/api/publico/nebula-studio/citas/${id}/cancelar`,
      { method: "PATCH", body: JSON.stringify({ paisTelefono, telefono, motivo }) },
    ),
  calificarCita: (id: string, paisTelefono: string, telefono: string, estrellas: number, comentario: string) =>
    solicitar<Cita>(`/api/publico/nebula-studio/citas/${id}/calificacion`, {
      method: "POST",
      body: JSON.stringify({ paisTelefono, telefono, estrellas, comentario }),
    }),
  obtenerResumen: () => solicitar<ResumenAdmin>("/api/admin/resumen"),
  obtenerCitas: () => solicitar<Cita[]>("/api/admin/citas"),
  obtenerHorarios: () =>
    solicitar<{ horarios: HorarioEmpleado[]; empleados: Empleado[] }>("/api/admin/horarios"),
  guardarHorario: (horario: HorarioEmpleado) =>
    solicitar<HorarioEmpleado>(`/api/admin/horarios/${horario.empleadoId}`, {
      method: "PUT",
      body: JSON.stringify(horario),
    }),
  iniciarSesion: (correo: string, pin: string) =>
    solicitar<{ sesion: Sesion; empleado: Empleado | null }>("/api/autenticacion/iniciar", {
      method: "POST",
      body: JSON.stringify({ correo, pin }),
    }),
  obtenerResumenEmpleado: (token: string) =>
    solicitar<ResumenEmpleado>("/api/empleado/resumen", {
      headers: { Authorization: `Bearer ${token}` },
    }),
  guardarHorarioEmpleado: (token: string, horario: HorarioEmpleado) =>
    solicitar<HorarioEmpleado>("/api/empleado/horario", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(horario),
    }),
};

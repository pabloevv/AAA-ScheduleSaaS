import type { RepositorioEnMemoria } from "../datos/repositorio-en-memoria.js";

const partesFecha = (fecha: Date, zonaHoraria: string) => {
  const partes = new Intl.DateTimeFormat("es-CR", {
    timeZone: zonaHoraria,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(fecha);
  const leer = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((parte) => parte.type === tipo)?.value ?? "";
  return { dia: `${leer("year")}-${leer("month")}-${leer("day")}`, mes: `${leer("year")}-${leer("month")}` };
};

export const construirResumenEmpleado = (
  repositorio: RepositorioEnMemoria,
  tenantId: string,
  empleadoId: string,
  ahora = new Date(),
) => {
  const tenant = repositorio.obtenerTenant(tenantId);
  const empleado = repositorio.buscarEmpleado(tenantId, empleadoId);
  if (!tenant || !empleado) return null;

  const citas = repositorio
    .listarCitas(tenantId)
    .filter((cita) => cita.empleadoId === empleadoId)
    .sort((a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime());
  const referencia = partesFecha(ahora, tenant.zonaHoraria);
  const completadasMes = citas.filter(
    (cita) => cita.estado === "COMPLETADA" && partesFecha(new Date(cita.inicio), tenant.zonaHoraria).mes === referencia.mes,
  );
  const calificaciones = citas.flatMap((cita) =>
    cita.estado === "COMPLETADA" && cita.calificacion ? [cita.calificacion.estrellas] : [],
  );
  const proximas = citas.filter(
    (cita) => ["PENDIENTE", "CONFIRMADA"].includes(cita.estado) && new Date(cita.inicio) >= ahora,
  );

  return {
    tenant,
    empleado,
    horario: repositorio.buscarHorario(tenantId, empleadoId),
    citas,
    metricas: {
      hoy: citas.filter(
        (cita) => cita.estado !== "CANCELADA" && partesFecha(new Date(cita.inicio), tenant.zonaHoraria).dia === referencia.dia,
      ).length,
      proximas: proximas.length,
      completadasMes: completadasMes.length,
      calificacionPromedio: calificaciones.length
        ? Number((calificaciones.reduce((total, valor) => total + valor, 0) / calificaciones.length).toFixed(1))
        : 0,
    },
    notificaciones: proximas.slice(0, 5).map((cita) => ({
      id: `notificacion_${cita.id}`,
      citaId: cita.id,
      titulo: cita.estado === "PENDIENTE" ? "Nueva cita por confirmar" : "Cita asignada",
      mensaje: "Tienes una cita asignada en tu agenda.",
      creadaEn: cita.creadaEn,
      leida: false,
    })),
  };
};

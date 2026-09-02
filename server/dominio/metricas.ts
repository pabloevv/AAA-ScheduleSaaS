import { differenceInCalendarDays, isSameDay, isSameMonth, isSameWeek } from "date-fns";
import type { RepositorioEnMemoria } from "../datos/repositorio-en-memoria.js";

export const calcularMetricas = (repositorio: RepositorioEnMemoria, tenantId: string) => {
  const ahora = new Date();
  const citas = repositorio.listarCitas(tenantId);
  const completadas = citas.filter((cita) => cita.estado === "COMPLETADA");
  const servicios = repositorio.listarServicios(tenantId);
  const empleados = repositorio.listarEmpleados(tenantId);

  const volumen = {
    dia: completadas.filter((cita) => isSameDay(new Date(cita.inicio), ahora)).length,
    semana: completadas.filter((cita) => isSameWeek(new Date(cita.inicio), ahora, { weekStartsOn: 1 })).length,
    mes: completadas.filter((cita) => isSameMonth(new Date(cita.inicio), ahora)).length,
  };

  const ingresosMes = completadas
    .filter((cita) => isSameMonth(new Date(cita.inicio), ahora))
    .reduce((total, cita) => total + (servicios.find((servicio) => servicio.id === cita.servicioId)?.precio ?? 0), 0);

  const ranking = empleados
    .map((empleado) => {
      const citasEmpleado = completadas.filter((cita) => cita.empleadoId === empleado.id);
      const calificaciones = citasEmpleado.flatMap((cita) =>
        cita.calificacion ? [cita.calificacion.estrellas] : [],
      );
      return {
        ...empleado,
        completadas: citasEmpleado.length,
        calificacion:
          calificaciones.length > 0
            ? Number((calificaciones.reduce((a, b) => a + b, 0) / calificaciones.length).toFixed(1))
            : 0,
      };
    })
    .sort((a, b) => b.completadas - a.completadas || b.calificacion - a.calificacion);

  const serviciosPopulares = servicios
    .map((servicio) => ({
      ...servicio,
      reservas: completadas.filter((cita) => cita.servicioId === servicio.id).length,
    }))
    .sort((a, b) => b.reservas - a.reservas);

  const actividadSemanal = Array.from({ length: 7 }, (_, indice) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - (6 - indice));
    return {
      fecha: fecha.toISOString(),
      cantidad: completadas.filter((cita) => differenceInCalendarDays(fecha, new Date(cita.inicio)) === 0).length,
    };
  });

  const proximas = citas.filter(
    (cita) => ["PENDIENTE", "CONFIRMADA"].includes(cita.estado) && new Date(cita.inicio) >= ahora,
  ).length;

  return { volumen, ingresosMes, ranking, serviciosPopulares, actividadSemanal, proximas };
};

import { addMinutes, differenceInMinutes, format, isBefore, isEqual, startOfDay } from "date-fns";
import type { RepositorioEnMemoria } from "../datos/repositorio-en-memoria.js";
import type { Cita, Empleado, FranjaDisponible, NuevaCita } from "./tipos.js";
import { normalizarTelefono } from "./telefono.js";

export class ErrorDominio extends Error {
  constructor(
    mensaje: string,
    public codigo: string,
    public estadoHttp = 400,
  ) {
    super(mensaje);
  }
}

const minutosHora = (hora: string) => {
  const [horas, minutos] = hora.split(":").map(Number);
  return horas * 60 + minutos;
};

const seSuperponen = (inicioA: Date, finA: Date, inicioB: Date, finB: Date) =>
  inicioA < finB && inicioB < finA;

const fechaLocalIso = (fecha: string, minutos: number) => {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `${fecha}T${String(horas).padStart(2, "0")}:${String(resto).padStart(2, "0")}:00-06:00`;
};

export interface EvaluacionEmpleado {
  empleado: Empleado;
  elegible: boolean;
  motivo: string;
  citasDelDia: number;
  minutosDelDia: number;
}

export const evaluarEmpleados = (
  repositorio: RepositorioEnMemoria,
  tenantId: string,
  servicioId: string,
  inicio: Date,
  fin: Date,
  empleadoPreferidoId?: string,
): EvaluacionEmpleado[] => {
  const fecha = format(inicio, "yyyy-MM-dd");
  const diaSemana = new Date(`${fecha}T12:00:00-06:00`).getDay();
  const minutoInicio = inicio.getUTCHours() * 60 + inicio.getUTCMinutes() - 6 * 60;
  const minutoInicioNormalizado = ((minutoInicio % 1440) + 1440) % 1440;
  const duracion = differenceInMinutes(fin, inicio);
  const minutoFin = minutoInicioNormalizado + duracion;
  const citas = repositorio.listarCitas(tenantId);
  const ausencias = repositorio.listarAusencias(tenantId);

  return repositorio
    .listarEmpleados(tenantId)
    .filter((empleado) => !empleadoPreferidoId || empleado.id === empleadoPreferidoId)
    .map((empleado) => {
      const citasDelDia = citas.filter(
        (cita) =>
          cita.empleadoId === empleado.id &&
          cita.inicio.slice(0, 10) === fecha &&
          cita.estado !== "CANCELADA",
      );
      const minutosDelDia = citasDelDia.reduce(
        (total, cita) => total + differenceInMinutes(new Date(cita.fin), new Date(cita.inicio)),
        0,
      );

      if (!empleado.servicioIds.includes(servicioId)) {
        return { empleado, elegible: false, motivo: "No está habilitado para este servicio", citasDelDia: 0, minutosDelDia: 0 };
      }

      const horario = repositorio.buscarHorario(tenantId, empleado.id);
      const dia = horario?.dias.find((elemento) => elemento.diaSemana === diaSemana);
      if (!dia?.activo) {
        return { empleado, elegible: false, motivo: "No trabaja ese día", citasDelDia: citasDelDia.length, minutosDelDia };
      }

      const cubreJornada = dia.jornadas.some(
        (jornada) =>
          minutoInicioNormalizado >= minutosHora(jornada.inicio) && minutoFin <= minutosHora(jornada.fin),
      );
      if (!cubreJornada) {
        return { empleado, elegible: false, motivo: "Fuera de su jornada", citasDelDia: citasDelDia.length, minutosDelDia };
      }

      const tocaPausa = dia.pausas.some((pausa) => {
        const pausaInicio = minutosHora(pausa.inicio);
        const pausaFin = minutosHora(pausa.fin);
        return minutoInicioNormalizado < pausaFin && pausaInicio < minutoFin;
      });
      if (tocaPausa) {
        return { empleado, elegible: false, motivo: "Coincide con una pausa", citasDelDia: citasDelDia.length, minutosDelDia };
      }

      const tieneAusencia = ausencias.some(
        (ausencia) =>
          ausencia.empleadoId === empleado.id &&
          seSuperponen(inicio, fin, new Date(ausencia.inicio), new Date(ausencia.fin)),
      );
      if (tieneAusencia) {
        return { empleado, elegible: false, motivo: "Tiene una ausencia registrada", citasDelDia: citasDelDia.length, minutosDelDia };
      }

      const tieneCita = citasDelDia.some((cita) =>
        seSuperponen(inicio, fin, new Date(cita.inicio), new Date(cita.fin)),
      );
      if (tieneCita) {
        return { empleado, elegible: false, motivo: "Ya tiene una cita en ese intervalo", citasDelDia: citasDelDia.length, minutosDelDia };
      }

      return { empleado, elegible: true, motivo: "Disponible y calificado", citasDelDia: citasDelDia.length, minutosDelDia };
    });
};

export const elegirEmpleado = (evaluaciones: EvaluacionEmpleado[]) =>
  evaluaciones
    .filter((evaluacion) => evaluacion.elegible)
    .sort(
      (a, b) =>
        a.citasDelDia - b.citasDelDia ||
        a.minutosDelDia - b.minutosDelDia ||
        a.empleado.id.localeCompare(b.empleado.id),
    )[0];

export const obtenerDisponibilidad = (
  repositorio: RepositorioEnMemoria,
  tenantId: string,
  servicioId: string,
  fecha: string,
  empleadoId?: string,
): FranjaDisponible[] => {
  const servicio = repositorio.buscarServicio(tenantId, servicioId);
  if (!servicio) throw new ErrorDominio("El servicio no existe.", "SERVICIO_NO_ENCONTRADO", 404);

  const ahora = new Date();
  const franjas: FranjaDisponible[] = [];
  for (let minutos = 9 * 60; minutos <= 18 * 60 - servicio.duracionMinutos; minutos += 30) {
    const inicio = new Date(fechaLocalIso(fecha, minutos));
    const fin = addMinutes(inicio, servicio.duracionMinutos);
    if (isBefore(inicio, ahora) || isEqual(inicio, ahora)) continue;
    const evaluaciones = evaluarEmpleados(repositorio, tenantId, servicioId, inicio, fin, empleadoId);
    const elegido = elegirEmpleado(evaluaciones);
    if (!elegido) continue;
    franjas.push({
      inicio: inicio.toISOString(),
      fin: fin.toISOString(),
      hora: `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`,
      empleadoId: elegido.empleado.id,
      empleadoNombre: elegido.empleado.nombre,
      disponibles: evaluaciones.filter((evaluacion) => evaluacion.elegible).length,
    });
  }
  return franjas;
};

export const crearCita = (
  repositorio: RepositorioEnMemoria,
  tenantId: string,
  datos: NuevaCita,
) => {
  const telefonoNormalizado = normalizarTelefono(datos?.cliente?.paisTelefono, datos?.cliente?.telefono);
  if (
    !datos ||
    typeof datos.servicioId !== "string" ||
    typeof datos.inicio !== "string" ||
    !datos.cliente ||
    typeof datos.cliente.nombre !== "string" ||
    datos.cliente.nombre.trim().length < 2 ||
    !telefonoNormalizado ||
    typeof datos.cliente.correo !== "string" ||
    !/^\S+@\S+\.\S+$/.test(datos.cliente.correo)
  ) {
    throw new ErrorDominio("Revisa el servicio, la fecha y tus datos de contacto.", "DATOS_INVALIDOS", 422);
  }
  const tenant = repositorio.obtenerTenant(tenantId);
  const servicio = repositorio.buscarServicio(tenantId, datos.servicioId);
  if (!tenant || !servicio) throw new ErrorDominio("No pudimos encontrar el servicio.", "SERVICIO_NO_ENCONTRADO", 404);

  const cliente = repositorio.guardarCliente(tenantId, { ...datos.cliente, telefono: telefonoNormalizado });
  if (cliente.bloqueadoHasta && new Date(cliente.bloqueadoHasta) > new Date()) {
    throw new ErrorDominio(
      `Las reservas están pausadas para este número hasta el ${new Intl.DateTimeFormat("es-CR", { dateStyle: "long", timeZone: tenant.zonaHoraria }).format(new Date(cliente.bloqueadoHasta))}.`,
      "CLIENTE_BLOQUEADO",
      403,
    );
  }

  const inicio = new Date(datos.inicio);
  const fin = addMinutes(inicio, servicio.duracionMinutos);
  if (Number.isNaN(inicio.getTime()) || inicio <= new Date()) {
    throw new ErrorDominio("La fecha de la cita no es válida.", "FECHA_INVALIDA");
  }

  // En producción esta comprobación y el INSERT vivirán en una transacción con protección antisolapamiento.
  const evaluaciones = evaluarEmpleados(
    repositorio,
    tenantId,
    servicio.id,
    inicio,
    fin,
    datos.empleadoId,
  );
  const elegido = elegirEmpleado(evaluaciones);
  if (!elegido) {
    throw new ErrorDominio("Ese horario acaba de dejar de estar disponible. Elige otro.", "HORARIO_OCUPADO", 409);
  }

  const cita: Cita = {
    id: `cita_${Date.now()}`,
    tenantId,
    clienteId: cliente.id,
    servicioId: servicio.id,
    empleadoId: elegido.empleado.id,
    inicio: inicio.toISOString(),
    fin: fin.toISOString(),
    estado: "CONFIRMADA",
    notas: datos.notas?.trim() ?? "",
    creadaEn: new Date().toISOString(),
  };
  repositorio.guardarCita(cita);
  return { cita, empleado: elegido.empleado, cliente };
};

export const cancelarCita = (
  repositorio: RepositorioEnMemoria,
  tenantId: string,
  citaId: string,
  paisTelefono: string,
  telefono: string,
  motivo: string,
) => {
  const tenant = repositorio.obtenerTenant(tenantId);
  const cita = repositorio.buscarCita(tenantId, citaId);
  const telefonoNormalizado = normalizarTelefono(paisTelefono, telefono);
  const cliente = telefonoNormalizado ? repositorio.buscarClientePorTelefono(tenantId, telefonoNormalizado) : undefined;
  if (!tenant || !cita || !cliente || cita.clienteId !== cliente.id) {
    throw new ErrorDominio("No encontramos esa cita.", "CITA_NO_ENCONTRADA", 404);
  }
  if (!(["PENDIENTE", "CONFIRMADA"] as const).includes(cita.estado as "PENDIENTE" | "CONFIRMADA")) {
    throw new ErrorDominio("Esta cita ya no se puede cancelar.", "ESTADO_INVALIDO");
  }
  if (differenceInMinutes(new Date(cita.inicio), new Date()) < tenant.politicaCancelacionHoras * 60) {
    throw new ErrorDominio(
      `La cancelación en línea cierra ${tenant.politicaCancelacionHoras} horas antes. Contáctanos por teléfono.`,
      "FUERA_DE_POLITICA",
    );
  }

  cita.estado = "CANCELADA";
  cita.cancelacion = { momento: new Date().toISOString(), motivo: motivo || "Sin motivo", actor: "CLIENTE" };
  repositorio.actualizarCita(cita);

  const inicioMes = startOfDay(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const cancelacionesMes = repositorio
    .listarCitasCliente(tenantId, cliente.id)
    .filter(
      (elemento) =>
        elemento.cancelacion?.actor === "CLIENTE" && new Date(elemento.cancelacion.momento) >= inicioMes,
    ).length;

  if (cancelacionesMes >= tenant.maxCancelacionesMes) {
    const bloqueadoHasta = new Date();
    bloqueadoHasta.setDate(bloqueadoHasta.getDate() + tenant.diasBloqueo);
    cliente.bloqueadoHasta = bloqueadoHasta.toISOString();
    repositorio.actualizarCliente(cliente);
  }

  return {
    cita,
    cancelacionesMes,
    bloqueadoHasta: cliente.bloqueadoHasta,
    mensaje:
      cliente.bloqueadoHasta !== null
        ? `Cita cancelada. Alcanzaste ${tenant.maxCancelacionesMes} cancelaciones este mes; las reservas se pausaron por ${tenant.diasBloqueo} días.`
        : `Cita cancelada. Llevas ${cancelacionesMes} de ${tenant.maxCancelacionesMes} cancelaciones este mes.`,
  };
};

export const calificarCita = (
  repositorio: RepositorioEnMemoria,
  tenantId: string,
  citaId: string,
  paisTelefono: string,
  telefono: string,
  estrellas: number,
  comentario: string,
) => {
  const cita = repositorio.buscarCita(tenantId, citaId);
  const telefonoNormalizado = normalizarTelefono(paisTelefono, telefono);
  const cliente = telefonoNormalizado ? repositorio.buscarClientePorTelefono(tenantId, telefonoNormalizado) : undefined;
  if (!cita || !cliente || cita.clienteId !== cliente.id) {
    throw new ErrorDominio("No encontramos esa cita.", "CITA_NO_ENCONTRADA", 404);
  }
  if (cita.estado !== "COMPLETADA") {
    throw new ErrorDominio("Solo puedes calificar servicios completados.", "CITA_NO_COMPLETADA");
  }
  if (cita.calificacion) throw new ErrorDominio("Esta cita ya fue calificada.", "YA_CALIFICADA");
  if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5) {
    throw new ErrorDominio("Selecciona una calificación de 1 a 5 estrellas.", "CALIFICACION_INVALIDA");
  }
  cita.calificacion = { estrellas, comentario: comentario.trim(), creadaEn: new Date().toISOString() };
  repositorio.actualizarCita(cita);
  return cita;
};

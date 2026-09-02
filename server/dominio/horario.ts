import type { HorarioEmpleado, IntervaloHora } from "./tipos.js";

const patronHora = /^([01]\d|2[0-3]):[0-5]\d$/;
const intervaloValido = (intervalo: IntervaloHora) =>
  patronHora.test(intervalo.inicio) && patronHora.test(intervalo.fin) && intervalo.inicio < intervalo.fin;

export const horarioEsValido = (horario: HorarioEmpleado) =>
  Array.isArray(horario?.dias) &&
  horario.dias.length === 7 &&
  new Set(horario.dias.map((dia) => dia.diaSemana)).size === 7 &&
  horario.dias.every(
    (dia) =>
      Number.isInteger(dia.diaSemana) &&
      dia.diaSemana >= 0 &&
      dia.diaSemana <= 6 &&
      Array.isArray(dia.jornadas) &&
      Array.isArray(dia.pausas) &&
      (!dia.activo || dia.jornadas.length > 0) &&
      dia.jornadas.every(intervaloValido) &&
      dia.pausas.every(
        (pausa) =>
          intervaloValido(pausa) &&
          dia.jornadas.some((jornada) => pausa.inicio >= jornada.inicio && pausa.fin <= jornada.fin),
      ),
  );

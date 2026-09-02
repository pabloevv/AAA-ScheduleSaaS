import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...entradas: ClassValue[]) {
  return twMerge(clsx(entradas));
}

export const formatoMoneda = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  maximumFractionDigits: 0,
});

export const formatoHora = new Intl.DateTimeFormat("es-CR", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "America/Costa_Rica",
});

export const formatoFechaCorta = new Intl.DateTimeFormat("es-CR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "America/Costa_Rica",
});

export const formatoFechaCompleta = new Intl.DateTimeFormat("es-CR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "America/Costa_Rica",
});

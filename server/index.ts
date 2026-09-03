import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { autenticarCuenta, resolverSesion } from "./datos/cuentas.js";
import { repositorio } from "./datos/repositorio-en-memoria.js";
import type { HorarioEmpleado, SesionDemo } from "./dominio/tipos.js";
import {
  ErrorDominio,
  calificarCita,
  cancelarCita,
  crearCita,
  obtenerDisponibilidad,
} from "./dominio/agenda.js";
import { calcularMetricas } from "./dominio/metricas.js";
import { construirResumenEmpleado } from "./dominio/empleado.js";
import { horarioEsValido } from "./dominio/horario.js";
import { normalizarTelefono } from "./dominio/telefono.js";

const aplicacion = express();
const puerto = Number(process.env.PUERTO_API ?? 3001);
const TENANT_SESION_DEMO = "tenant_nebula";

aplicacion.use(cors());
aplicacion.use(express.json());

const presentarCita = (tenantId: string, cita: ReturnType<typeof repositorio.buscarCita>) => {
  if (!cita) return null;
  return {
    ...cita,
    cliente: repositorio.buscarCliente(tenantId, cita.clienteId),
    servicio: repositorio.buscarServicio(tenantId, cita.servicioId),
    empleado: repositorio.buscarEmpleado(tenantId, cita.empleadoId),
  };
};

const requerirSesionEmpleado = (solicitud: Request, respuesta: Response, siguiente: NextFunction) => {
  const token = solicitud.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "";
  const sesion = resolverSesion(token);
  if (!sesion) return respuesta.status(401).json({ mensaje: "Tu sesión no es válida. Vuelve a ingresar." });
  if (sesion.rol !== "EMPLEADO" || !sesion.empleadoId) {
    return respuesta.status(403).json({ mensaje: "Esta sección corresponde a una cuenta de empleado." });
  }
  respuesta.locals.sesion = sesion;
  return siguiente();
};

aplicacion.get("/api/salud", (_solicitud, respuesta) => {
  respuesta.json({ estado: "ok", modo: "demo", persistencia: "memoria" });
});

aplicacion.post("/api/autenticacion/iniciar", (solicitud, respuesta) => {
  const correo = typeof solicitud.body?.correo === "string" ? solicitud.body.correo : "";
  const pin = typeof solicitud.body?.pin === "string" ? solicitud.body.pin : "";
  const sesion = autenticarCuenta(correo, pin);
  if (!sesion) return respuesta.status(401).json({ mensaje: "El correo o el PIN no coinciden." });
  return respuesta.json({
    sesion,
    empleado: sesion.empleadoId ? repositorio.buscarEmpleado(sesion.tenantId, sesion.empleadoId) : null,
  });
});

aplicacion.get("/api/publico/:slug/configuracion", (solicitud, respuesta) => {
  const tenant = repositorio.obtenerTenantPorSlug(solicitud.params.slug);
  if (!tenant) return respuesta.status(404).json({ mensaje: "Negocio no encontrado." });
  return respuesta.json({
    tenant,
    servicios: repositorio.listarServicios(tenant.id),
    empleados: repositorio.listarEmpleados(tenant.id),
  });
});

aplicacion.get("/api/publico/:slug/disponibilidad", (solicitud, respuesta) => {
  const tenant = repositorio.obtenerTenantPorSlug(solicitud.params.slug);
  if (!tenant) return respuesta.status(404).json({ mensaje: "Negocio no encontrado." });
  const { servicioId, fecha, empleadoId } = solicitud.query as Record<string, string | undefined>;
  if (!servicioId || !fecha) return respuesta.status(400).json({ mensaje: "Servicio y fecha son requeridos." });
  return respuesta.json(obtenerDisponibilidad(repositorio, tenant.id, servicioId, fecha, empleadoId));
});

aplicacion.post("/api/publico/:slug/citas", (solicitud, respuesta) => {
  const tenant = repositorio.obtenerTenantPorSlug(solicitud.params.slug);
  if (!tenant) return respuesta.status(404).json({ mensaje: "Negocio no encontrado." });
  const resultado = crearCita(repositorio, tenant.id, solicitud.body);
  return respuesta.status(201).json({ ...resultado, cita: presentarCita(tenant.id, resultado.cita) });
});

aplicacion.get("/api/publico/:slug/mis-citas", (solicitud, respuesta) => {
  const tenant = repositorio.obtenerTenantPorSlug(solicitud.params.slug);
  if (!tenant) return respuesta.status(404).json({ mensaje: "Negocio no encontrado." });
  const telefono = String(solicitud.query.telefono ?? "");
  const paisTelefono = String(solicitud.query.paisTelefono ?? "CR");
  const telefonoNormalizado = normalizarTelefono(paisTelefono, telefono);
  const cliente = telefonoNormalizado ? repositorio.buscarClientePorTelefono(tenant.id, telefonoNormalizado) : undefined;
  if (!cliente) return respuesta.json({ cliente: null, citas: [] });
  const citas = repositorio
    .listarCitasCliente(tenant.id, cliente.id)
    .sort((a, b) => new Date(b.inicio).getTime() - new Date(a.inicio).getTime())
    .map((cita) => presentarCita(tenant.id, cita));
  return respuesta.json({ cliente, citas });
});

aplicacion.patch("/api/publico/:slug/citas/:id/cancelar", (solicitud, respuesta) => {
  const tenant = repositorio.obtenerTenantPorSlug(solicitud.params.slug);
  if (!tenant) return respuesta.status(404).json({ mensaje: "Negocio no encontrado." });
  return respuesta.json(
    cancelarCita(repositorio, tenant.id, solicitud.params.id, solicitud.body.paisTelefono, solicitud.body.telefono, solicitud.body.motivo),
  );
});

aplicacion.post("/api/publico/:slug/citas/:id/calificacion", (solicitud, respuesta) => {
  const tenant = repositorio.obtenerTenantPorSlug(solicitud.params.slug);
  if (!tenant) return respuesta.status(404).json({ mensaje: "Negocio no encontrado." });
  return respuesta.json(
    calificarCita(
      repositorio,
      tenant.id,
      solicitud.params.id,
      solicitud.body.paisTelefono,
      solicitud.body.telefono,
      Number(solicitud.body.estrellas),
      solicitud.body.comentario ?? "",
    ),
  );
});

aplicacion.get("/api/admin/resumen", (_solicitud, respuesta) => {
  const tenant = repositorio.obtenerTenant(TENANT_SESION_DEMO)!;
  const citas = repositorio
    .listarCitas(TENANT_SESION_DEMO)
    .map((cita) => presentarCita(TENANT_SESION_DEMO, cita));
  respuesta.json({
    tenant,
    metricas: calcularMetricas(repositorio, TENANT_SESION_DEMO),
    citas,
    servicios: repositorio.listarServicios(TENANT_SESION_DEMO),
    empleados: repositorio.listarEmpleados(TENANT_SESION_DEMO),
  });
});

aplicacion.get("/api/admin/citas", (_solicitud, respuesta) => {
  respuesta.json(
    repositorio
      .listarCitas(TENANT_SESION_DEMO)
      .map((cita) => presentarCita(TENANT_SESION_DEMO, cita)),
  );
});

aplicacion.get("/api/admin/horarios", (_solicitud, respuesta) => {
  respuesta.json({
    horarios: repositorio.listarHorarios(TENANT_SESION_DEMO),
    empleados: repositorio.listarEmpleados(TENANT_SESION_DEMO),
  });
});

aplicacion.put("/api/admin/horarios/:empleadoId", (solicitud, respuesta) => {
  const horario = solicitud.body as HorarioEmpleado;
  if (!horarioEsValido(horario)) {
    throw new ErrorDominio("El horario contiene días o intervalos no válidos.", "HORARIO_INVALIDO", 422);
  }
  const actualizado = repositorio.actualizarHorario(
    TENANT_SESION_DEMO,
    solicitud.params.empleadoId,
    horario,
  );
  if (!actualizado) return respuesta.status(404).json({ mensaje: "Horario no encontrado." });
  return respuesta.json(actualizado);
});

aplicacion.get("/api/empleado/resumen", requerirSesionEmpleado, (_solicitud, respuesta) => {
  const sesion = respuesta.locals.sesion as SesionDemo;
  const resumen = construirResumenEmpleado(repositorio, sesion.tenantId, sesion.empleadoId!);
  if (!resumen) return respuesta.status(404).json({ mensaje: "No encontramos el perfil de empleado." });

  const citas = resumen.citas.map((cita) => presentarCita(sesion.tenantId, cita));
  const notificaciones = resumen.notificaciones.map((notificacion) => {
    const cita = citas.find((elemento) => elemento?.id === notificacion.citaId);
    return {
      ...notificacion,
      mensaje: cita
        ? `${cita.cliente?.nombre ?? "Un cliente"} reservó ${cita.servicio?.nombre ?? "un servicio"}.`
        : notificacion.mensaje,
      inicio: cita?.inicio,
    };
  });

  return respuesta.json({ ...resumen, citas, notificaciones });
});

aplicacion.put("/api/empleado/horario", requerirSesionEmpleado, (solicitud, respuesta) => {
  const sesion = respuesta.locals.sesion as SesionDemo;
  const horario = solicitud.body as HorarioEmpleado;
  if (!horarioEsValido(horario)) {
    throw new ErrorDominio("El horario contiene días o intervalos no válidos.", "HORARIO_INVALIDO", 422);
  }
  const actualizado = repositorio.actualizarHorario(sesion.tenantId, sesion.empleadoId!, {
    ...horario,
    tenantId: sesion.tenantId,
    empleadoId: sesion.empleadoId!,
  });
  if (!actualizado) return respuesta.status(404).json({ mensaje: "Horario no encontrado." });
  return respuesta.json(actualizado);
});

aplicacion.use((error: unknown, _solicitud: Request, respuesta: Response, _siguiente: NextFunction) => {
  if (error instanceof ErrorDominio) {
    return respuesta.status(error.estadoHttp).json({ mensaje: error.message, codigo: error.codigo });
  }
  console.error(error);
  return respuesta.status(500).json({ mensaje: "Ocurrió un error inesperado en la demo." });
});

export { aplicacion };

if (process.env.NODE_ENV !== "production" && !process.env.NETLIFY) {
  aplicacion.listen(puerto, () => {
    console.log(`API demo disponible en http://localhost:${puerto}`);
  });
}

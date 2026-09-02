import type {
  Ausencia,
  Cita,
  Cliente,
  Empleado,
  HorarioEmpleado,
  Servicio,
  Tenant,
} from "../dominio/tipos.js";

const fechaLocal = (dias: number, hora: number, minutos = 0) => {
  const fecha = new Date();
  fecha.setHours(12, 0, 0, 0);
  fecha.setDate(fecha.getDate() + dias);
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}T${String(hora).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:00-06:00`;
};

export const tenant: Tenant = {
  id: "tenant_nebula",
  slug: "nebula-studio",
  nombre: "Nébula Studio",
  tipoNegocio: "Barbería & cuidado",
  zonaHoraria: "America/Costa_Rica",
  moneda: "CRC",
  colorMarca: "#6759E8",
  logoTexto: "N",
  logoUrl: null,
  colorFondoLogo: "#6759E8",
  fondoLogoTransparente: false,
  direccion: "Barrio Escalante, San José",
  telefono: "+506 2222-0184",
  politicaCancelacionHoras: 4,
  maxCancelacionesMes: 3,
  diasBloqueo: 14,
};

export const servicios: Servicio[] = [
  {
    id: "srv_corte",
    tenantId: tenant.id,
    nombre: "Corte & estilo",
    descripcion: "Asesoría, lavado y acabado personalizado.",
    duracionMinutos: 45,
    precio: 12000,
    color: "#6759E8",
    icono: "tijeras",
    activo: true,
  },
  {
    id: "srv_barba",
    tenantId: tenant.id,
    nombre: "Barba ritual",
    descripcion: "Perfilado, toalla caliente e hidratación.",
    duracionMinutos: 30,
    precio: 8500,
    color: "#E99A6C",
    icono: "barba",
    activo: true,
  },
  {
    id: "srv_combo",
    tenantId: tenant.id,
    nombre: "Experiencia completa",
    descripcion: "Corte, barba ritual y styling final.",
    duracionMinutos: 75,
    precio: 18500,
    color: "#2DB6A3",
    icono: "combo",
    activo: true,
  },
  {
    id: "srv_facial",
    tenantId: tenant.id,
    nombre: "Limpieza facial",
    descripcion: "Limpieza profunda, vapor y mascarilla.",
    duracionMinutos: 60,
    precio: 16000,
    color: "#E875A5",
    icono: "brillo",
    activo: true,
  },
];

export const empleados: Empleado[] = [
  {
    id: "emp_mateo",
    tenantId: tenant.id,
    nombre: "Mateo Vargas",
    iniciales: "MV",
    cargo: "Barbero senior",
    color: "#6759E8",
    activo: true,
    servicioIds: ["srv_corte", "srv_barba", "srv_combo"],
  },
  {
    id: "emp_valentina",
    tenantId: tenant.id,
    nombre: "Valentina Mora",
    iniciales: "VM",
    cargo: "Estilista",
    color: "#E875A5",
    activo: true,
    servicioIds: ["srv_corte", "srv_facial"],
  },
  {
    id: "emp_daniel",
    tenantId: tenant.id,
    nombre: "Daniel Rojas",
    iniciales: "DR",
    cargo: "Barbero",
    color: "#2DB6A3",
    activo: true,
    servicioIds: ["srv_corte", "srv_barba", "srv_combo", "srv_facial"],
  },
];

const diasLaborales = (sabadoHasta = "15:00") =>
  Array.from({ length: 7 }, (_, diaSemana) => ({
    diaSemana,
    activo: diaSemana >= 1 && diaSemana <= 6,
    jornadas:
      diaSemana >= 1 && diaSemana <= 5
        ? [{ inicio: "09:00", fin: "18:00" }]
        : diaSemana === 6
          ? [{ inicio: "09:00", fin: sabadoHasta }]
          : [],
    pausas: diaSemana >= 1 && diaSemana <= 5 ? [{ inicio: "13:00", fin: "14:00" }] : [],
  }));

export const horarios: HorarioEmpleado[] = empleados.map((empleado, indice) => ({
  tenantId: tenant.id,
  empleadoId: empleado.id,
  zonaHoraria: tenant.zonaHoraria,
  dias: diasLaborales(indice === 1 ? "14:00" : "15:00"),
}));

export const clientes: Cliente[] = [
  {
    id: "cli_sofia",
    tenantId: tenant.id,
    nombre: "Sofía Herrera",
    paisTelefono: "CR",
    telefono: "(+506) 88881024",
    correo: "sofia@demo.cr",
    bloqueadoHasta: null,
  },
  {
    id: "cli_andres",
    tenantId: tenant.id,
    nombre: "Andrés Jiménez",
    paisTelefono: "CR",
    telefono: "(+506) 83124401",
    correo: "andres@correo.cr",
    bloqueadoHasta: null,
  },
  {
    id: "cli_lucia",
    tenantId: tenant.id,
    nombre: "Lucía Solano",
    paisTelefono: "CR",
    telefono: "(+506) 87019271",
    correo: "lucia@correo.cr",
    bloqueadoHasta: null,
  },
  {
    id: "cli_felipe",
    tenantId: tenant.id,
    nombre: "Felipe Castro",
    paisTelefono: "CR",
    telefono: "(+506) 88193382",
    correo: "felipe@correo.cr",
    bloqueadoHasta: null,
  },
];

export const citas: Cita[] = [
  {
    id: "cita_001",
    tenantId: tenant.id,
    clienteId: "cli_sofia",
    servicioId: "srv_corte",
    empleadoId: "emp_mateo",
    inicio: fechaLocal(0, 9),
    fin: fechaLocal(0, 9, 45),
    estado: "COMPLETADA",
    notas: "Degradado bajo",
    creadaEn: fechaLocal(-3, 15),
    calificacion: { estrellas: 5, comentario: "Excelente atención.", creadaEn: fechaLocal(0, 11) },
  },
  {
    id: "cita_002",
    tenantId: tenant.id,
    clienteId: "cli_andres",
    servicioId: "srv_combo",
    empleadoId: "emp_daniel",
    inicio: fechaLocal(0, 10),
    fin: fechaLocal(0, 11, 15),
    estado: "COMPLETADA",
    notas: "",
    creadaEn: fechaLocal(-4, 12),
    calificacion: { estrellas: 4, comentario: "Muy buen servicio.", creadaEn: fechaLocal(0, 13) },
  },
  {
    id: "cita_003",
    tenantId: tenant.id,
    clienteId: "cli_lucia",
    servicioId: "srv_facial",
    empleadoId: "emp_valentina",
    inicio: fechaLocal(0, 11, 30),
    fin: fechaLocal(0, 12, 30),
    estado: "CONFIRMADA",
    notas: "Piel sensible",
    creadaEn: fechaLocal(-2, 9),
  },
  {
    id: "cita_004",
    tenantId: tenant.id,
    clienteId: "cli_felipe",
    servicioId: "srv_barba",
    empleadoId: "emp_mateo",
    inicio: fechaLocal(0, 14),
    fin: fechaLocal(0, 14, 30),
    estado: "CONFIRMADA",
    notas: "",
    creadaEn: fechaLocal(-1, 17),
  },
  {
    id: "cita_005",
    tenantId: tenant.id,
    clienteId: "cli_sofia",
    servicioId: "srv_facial",
    empleadoId: "emp_valentina",
    inicio: fechaLocal(1, 10),
    fin: fechaLocal(1, 11),
    estado: "CONFIRMADA",
    notas: "",
    creadaEn: fechaLocal(0, 8),
  },
  {
    id: "cita_006",
    tenantId: tenant.id,
    clienteId: "cli_andres",
    servicioId: "srv_corte",
    empleadoId: "emp_daniel",
    inicio: fechaLocal(1, 15),
    fin: fechaLocal(1, 15, 45),
    estado: "PENDIENTE",
    notas: "Primera visita",
    creadaEn: fechaLocal(0, 10),
  },
  {
    id: "cita_007",
    tenantId: tenant.id,
    clienteId: "cli_sofia",
    servicioId: "srv_barba",
    empleadoId: "emp_mateo",
    inicio: fechaLocal(3, 11),
    fin: fechaLocal(3, 11, 30),
    estado: "CANCELADA",
    notas: "",
    creadaEn: fechaLocal(-9, 8),
    cancelacion: { momento: fechaLocal(0, 7), motivo: "Cambio de planes", actor: "CLIENTE" },
  },
  {
    id: "cita_008",
    tenantId: tenant.id,
    clienteId: "cli_sofia",
    servicioId: "srv_corte",
    empleadoId: "emp_daniel",
    inicio: fechaLocal(4, 16),
    fin: fechaLocal(4, 16, 45),
    estado: "CANCELADA",
    notas: "",
    creadaEn: fechaLocal(-14, 11),
    cancelacion: { momento: fechaLocal(0, 8), motivo: "Imprevisto", actor: "CLIENTE" },
  },
  {
    id: "cita_009",
    tenantId: tenant.id,
    clienteId: "cli_felipe",
    servicioId: "srv_barba",
    empleadoId: "emp_mateo",
    inicio: fechaLocal(1, 9),
    fin: fechaLocal(1, 9, 30),
    estado: "CONFIRMADA",
    notas: "Mantener el largo de la barba",
    creadaEn: fechaLocal(0, 15),
  },
  ...Array.from({ length: 13 }, (_, indice): Cita => {
    const empleado = empleados[indice % empleados.length];
    const servicio = servicios[indice % servicios.length];
    const inicio = fechaLocal(-(indice + 1), 9 + (indice % 7), indice % 2 ? 30 : 0);
    const finFecha = new Date(inicio);
    finFecha.setMinutes(finFecha.getMinutes() + servicio.duracionMinutos);
    return {
      id: `cita_hist_${indice}`,
      tenantId: tenant.id,
      clienteId: clientes[indice % clientes.length].id,
      servicioId: servicio.id,
      empleadoId: empleado.id,
      inicio,
      fin: finFecha.toISOString(),
      estado: "COMPLETADA",
      notas: "",
      creadaEn: fechaLocal(-(indice + 3), 12),
      calificacion:
        indice % 4 === 0
          ? undefined
          : { estrellas: 4 + (indice % 3 === 0 ? 0 : 1), comentario: "", creadaEn: inicio },
    };
  }),
];

export const ausencias: Ausencia[] = [
  {
    id: "ausencia_1",
    tenantId: tenant.id,
    empleadoId: "emp_daniel",
    inicio: fechaLocal(2, 9),
    fin: fechaLocal(2, 12),
    motivo: "Cita médica",
  },
];

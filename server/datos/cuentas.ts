import type { CuentaUsuario, SesionDemo } from "../dominio/tipos.js";

export const cuentas: CuentaUsuario[] = [
  {
    id: "cuenta_lucia",
    tenantId: "tenant_nebula",
    correo: "lucia@nebula.demo",
    pin: "1234",
    nombre: "Lucía Araya",
    rol: "PROPIETARIO",
    activa: true,
  },
  {
    id: "cuenta_mateo",
    tenantId: "tenant_nebula",
    correo: "mateo@nebula.demo",
    pin: "1234",
    nombre: "Mateo Vargas",
    rol: "EMPLEADO",
    empleadoId: "emp_mateo",
    activa: true,
  },
  {
    id: "cuenta_valentina",
    tenantId: "tenant_nebula",
    correo: "valentina@nebula.demo",
    pin: "1234",
    nombre: "Valentina Mora",
    rol: "EMPLEADO",
    empleadoId: "emp_valentina",
    activa: true,
  },
  {
    id: "cuenta_daniel",
    tenantId: "tenant_nebula",
    correo: "daniel@nebula.demo",
    pin: "1234",
    nombre: "Daniel Rojas",
    rol: "EMPLEADO",
    empleadoId: "emp_daniel",
    activa: true,
  },
];

const tokenCuenta = (cuentaId: string) => `sesion_demo_${cuentaId}`;

const presentarSesion = (cuenta: CuentaUsuario): SesionDemo => ({
  token: tokenCuenta(cuenta.id),
  tenantId: cuenta.tenantId,
  cuentaId: cuenta.id,
  correo: cuenta.correo,
  nombre: cuenta.nombre,
  rol: cuenta.rol,
  empleadoId: cuenta.empleadoId,
});

export const autenticarCuenta = (correo: string, pin: string) => {
  const cuenta = cuentas.find(
    (elemento) => elemento.activa && elemento.correo.toLowerCase() === correo.trim().toLowerCase() && elemento.pin === pin,
  );
  return cuenta ? presentarSesion(cuenta) : null;
};

export const resolverSesion = (token: string) => {
  const cuenta = cuentas.find((elemento) => elemento.activa && tokenCuenta(elemento.id) === token);
  return cuenta ? presentarSesion(cuenta) : null;
};

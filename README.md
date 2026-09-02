# Nébula Reservas — Beta

Demo funcional de un SaaS multitenant para automatización de citas en negocios locales.

## Ejecutar

```bash
npm install
npm run dev
```

- Aplicación: http://localhost:5173
- API mock: http://localhost:3001/api/salud
- Acceso del equipo: http://localhost:5173/acceso

## Validar

```bash
npm test
npm run build
```

La API usa un repositorio en memoria reemplazable. `prisma/schema.prisma` contiene el modelo previsto para PostgreSQL con tablas compartidas y alcance obligatorio por `tenant_id`.

Para trabajar con Prisma, copia `.env.example` a `.env` y reemplaza la URL por la de tu PostgreSQL.

La interfaz detecta tamaño, orientación y tipo de puntero. En teléfono activa navegación inferior, objetivos táctiles de 48 px, dashboard compacto y agenda diaria; en escritorio conserva la navegación lateral y la agenda semanal de alta densidad.

## Cuentas de la demo

Todas usan el PIN `1234`:

- Propietaria: `lucia@nebula.demo`
- Empleados: `mateo@nebula.demo`, `valentina@nebula.demo` y `daniel@nebula.demo`

Cada sesión de empleado resuelve `tenantId` y `empleadoId` en el servidor. El portal `/mi-panel` muestra únicamente sus citas, avisos, métricas y horario; el cliente no puede elegir otro empleado modificando el cuerpo de la solicitud. En la beta los avisos se actualizan al enfocar la página y cada 20 segundos, sin añadir infraestructura de mensajería.

## Personalización

El editor incluye presets para barbería, spa, lavado de autos y salón de belleza. Permite cambiar paletas, icono, radios, portada, intensidad, textos, ubicación y teléfono. Durante la beta se persiste en `localStorage`; el esquema Prisma ya contempla estos campos por tenant.

Los clientes eligen país y escriben únicamente el número local. La interfaz lo formatea durante la escritura y la API lo normaliza antes de buscar o guardar; por ejemplo, `8560-7918` se almacena como `(+506) 85607918`.

# Arquitectura de la beta

## Objetivo de costo

La demo corre como un proceso Vite y un proceso Express con almacenamiento en memoria. La evolución de menor costo es desplegar el frontend estático en un CDN gratuito y API + PostgreSQL en un proveedor con capa gratuita, sin colas, Redis ni servicios push durante la beta.

## Límite multitenant

El servidor obtiene el tenant desde la sesión o desde el `slug` público resuelto por el backend. Nunca acepta `tenant_id` del cuerpo como fuente de autorización. El repositorio exige `tenantId` en cada consulta y el esquema Prisma lo repite en relaciones, índices y unicidades.

En producción conviene sumar políticas PostgreSQL RLS como defensa adicional, estableciendo el tenant autenticado al abrir cada transacción. RLS complementa —no reemplaza— el alcance explícito de Prisma.

## Disponibilidad y concurrencia

`server/dominio/agenda.ts` calcula franjas con intervalos semiabiertos `[inicio, fin)`, habilidades, jornada, pausas, ausencias y reservas existentes. La autoasignación ordena por:

1. Menor cantidad de citas del día local.
2. Menor cantidad total de minutos del día.
3. Identificador de empleado, como desempate estable.

La beta vuelve a comprobar disponibilidad justo antes de guardar. PostgreSQL añade una restricción `EXCLUDE` GiST por tenant y empleado para que dos solicitudes concurrentes no confirmen intervalos superpuestos.

## Sustitución de mocks

`RepositorioEnMemoria` es la única capa que conoce los arreglos mock. Puede reemplazarse por `RepositorioPrisma` conservando los casos de uso, respuestas HTTP y componentes React.

La personalización visual de la beta vive en `localStorage` para no añadir infraestructura. El modelo `Tenant` ya incorpora paleta, icono, portada, textos y contacto; al activar persistencia, el contexto de marca se reemplaza por endpoints administrativos con el tenant obtenido de la sesión.

## Teléfonos

El formulario separa país y número local. La API vuelve a validar país y longitud, elimina caracteres visuales y persiste un valor canónico como `(+506) 85607918`. El código de país también queda separado en `pais_telefono` para filtros, migraciones y futuras integraciones de mensajería.

## Notificaciones

La beta usa notificaciones visuales locales. La primera evolución recomendada es Server-Sent Events desde Express; evita el costo y la operación de una cola hasta que el volumen justifique otra arquitectura.

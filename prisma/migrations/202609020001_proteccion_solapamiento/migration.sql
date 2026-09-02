CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Intervalos semiabiertos [inicio, fin): permite citas contiguas, bloquea solapamientos.
ALTER TABLE "citas"
ADD CONSTRAINT "citas_empleado_sin_solapamiento"
EXCLUDE USING gist (
  "tenant_id" WITH =,
  "empleado_id" WITH =,
  tstzrange("inicio", "fin", '[)') WITH &&
)
WHERE ("estado" IN ('PENDIENTE', 'CONFIRMADA'));

ALTER TABLE "calificaciones"
ADD CONSTRAINT "calificaciones_estrellas_validas"
CHECK ("estrellas" BETWEEN 1 AND 5);

ALTER TABLE "horarios_laborales"
ADD CONSTRAINT "horario_intervalo_valido"
CHECK ("hora_inicio" < "hora_fin" AND "dia_semana" BETWEEN 0 AND 6);

ALTER TABLE "pausas_laborales"
ADD CONSTRAINT "pausa_intervalo_valido"
CHECK ("hora_inicio" < "hora_fin" AND "dia_semana" BETWEEN 0 AND 6);

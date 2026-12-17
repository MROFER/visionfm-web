import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Rediseño de Institucional (17/12/2026). Equipo: la ficha de cada integrante suma una frase suya y, en los
// columnistas, cada cuánto sale su columna y qué día. Quiénes somos: una frase de apertura debajo del título,
// aparte del relato.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_equipo_frecuencia" AS ENUM('semanal', 'mensual');
  CREATE TYPE "public"."enum_equipo_dia" AS ENUM('lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo');
  ALTER TABLE "equipo" ADD COLUMN "frase" varchar;
  ALTER TABLE "equipo" ADD COLUMN "frecuencia" "enum_equipo_frecuencia";
  ALTER TABLE "equipo" ADD COLUMN "dia" "enum_equipo_dia";
  ALTER TABLE "institucional" ADD COLUMN "frase_quienes_somos" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "institucional" DROP COLUMN "frase_quienes_somos";
  ALTER TABLE "equipo" DROP COLUMN "frase";
  ALTER TABLE "equipo" DROP COLUMN "frecuencia";
  ALTER TABLE "equipo" DROP COLUMN "dia";
  DROP TYPE "public"."enum_equipo_frecuencia";
  DROP TYPE "public"."enum_equipo_dia";`)
}

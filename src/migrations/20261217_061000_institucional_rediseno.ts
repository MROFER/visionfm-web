import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Rediseño de Institucional (17/12/2026). Equipo: la ficha de cada integrante suma una frase suya y, en los
// columnistas, cada cuánto sale su columna y qué día. Quiénes somos: frase de apertura, secciones numeradas con
// su texto, pilares de la identidad y frase de cierre.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_equipo_frecuencia" AS ENUM('semanal', 'mensual');
  CREATE TYPE "public"."enum_equipo_dia" AS ENUM('lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo');
  CREATE TYPE "public"."enum_institucional_secciones_quienes_somos_agregado" AS ENUM('linea-de-tiempo', 'pilares', 'equipo');
  CREATE TABLE "institucional_secciones_quienes_somos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"etiqueta" varchar NOT NULL,
  	"titulo" varchar NOT NULL,
  	"texto" jsonb,
  	"agregado" "enum_institucional_secciones_quienes_somos_agregado"
  );

  CREATE TABLE "institucional_pilares" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"texto" varchar
  );

  ALTER TABLE "equipo" ADD COLUMN "frase" varchar;
  ALTER TABLE "equipo" ADD COLUMN "frecuencia" "enum_equipo_frecuencia";
  ALTER TABLE "equipo" ADD COLUMN "dia" "enum_equipo_dia";
  ALTER TABLE "institucional" ADD COLUMN "frase_quienes_somos" varchar;
  ALTER TABLE "institucional" ADD COLUMN "cierre_quienes_somos" varchar;
  ALTER TABLE "institucional_secciones_quienes_somos" ADD CONSTRAINT "institucional_secciones_quienes_somos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."institucional"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "institucional_pilares" ADD CONSTRAINT "institucional_pilares_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."institucional"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "institucional_secciones_quienes_somos_order_idx" ON "institucional_secciones_quienes_somos" USING btree ("_order");
  CREATE INDEX "institucional_secciones_quienes_somos_parent_id_idx" ON "institucional_secciones_quienes_somos" USING btree ("_parent_id");
  CREATE INDEX "institucional_pilares_order_idx" ON "institucional_pilares" USING btree ("_order");
  CREATE INDEX "institucional_pilares_parent_id_idx" ON "institucional_pilares" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "institucional_secciones_quienes_somos" CASCADE;
  DROP TABLE "institucional_pilares" CASCADE;
  ALTER TABLE "institucional" DROP COLUMN "frase_quienes_somos";
  ALTER TABLE "institucional" DROP COLUMN "cierre_quienes_somos";
  ALTER TABLE "equipo" DROP COLUMN "frase";
  ALTER TABLE "equipo" DROP COLUMN "frecuencia";
  ALTER TABLE "equipo" DROP COLUMN "dia";
  DROP TYPE "public"."enum_equipo_frecuencia";
  DROP TYPE "public"."enum_equipo_dia";
  DROP TYPE "public"."enum_institucional_secciones_quienes_somos_agregado";`)
}

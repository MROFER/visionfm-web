import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_butacas_tomadas_estado" AS ENUM('reservada', 'vendida', 'bloqueada');
  CREATE TABLE "butacas_tomadas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"funcion_id" integer NOT NULL,
  	"butaca" varchar NOT NULL,
  	"estado" "enum_butacas_tomadas_estado" NOT NULL,
  	"version" numeric NOT NULL,
  	"vence" timestamp(3) with time zone,
  	"reserva" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "butacas_tomadas_id" integer;
  ALTER TABLE "butacas_tomadas" ADD CONSTRAINT "butacas_tomadas_funcion_id_funciones_id_fk" FOREIGN KEY ("funcion_id") REFERENCES "public"."funciones"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "butacas_tomadas_funcion_idx" ON "butacas_tomadas" USING btree ("funcion_id");
  CREATE INDEX "butacas_tomadas_estado_idx" ON "butacas_tomadas" USING btree ("estado");
  CREATE INDEX "butacas_tomadas_vence_idx" ON "butacas_tomadas" USING btree ("vence");
  CREATE INDEX "butacas_tomadas_reserva_idx" ON "butacas_tomadas" USING btree ("reserva");
  CREATE INDEX "butacas_tomadas_updated_at_idx" ON "butacas_tomadas" USING btree ("updated_at");
  CREATE INDEX "butacas_tomadas_created_at_idx" ON "butacas_tomadas" USING btree ("created_at");
  CREATE UNIQUE INDEX "funcion_butaca_idx" ON "butacas_tomadas" USING btree ("funcion_id","butaca");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_butacas_tomadas_fk" FOREIGN KEY ("butacas_tomadas_id") REFERENCES "public"."butacas_tomadas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_butacas_tomadas_id_idx" ON "payload_locked_documents_rels" USING btree ("butacas_tomadas_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "butacas_tomadas" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "butacas_tomadas" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_butacas_tomadas_fk";
  
  DROP INDEX "payload_locked_documents_rels_butacas_tomadas_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "butacas_tomadas_id";
  DROP TYPE "public"."enum_butacas_tomadas_estado";`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_salas_formatos" AS ENUM('2d', '3d');
  CREATE TABLE "salas_formatos" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_salas_formatos",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "salas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"cine_id" integer NOT NULL,
  	"en_uso" boolean DEFAULT true,
  	"plano" jsonb NOT NULL,
  	"butacas" numeric,
  	"version_plano" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cines" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"direccion" varchar NOT NULL,
  	"como_llegar" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "planos_sala" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sala_id" integer NOT NULL,
  	"version" numeric NOT NULL,
  	"plano" jsonb NOT NULL,
  	"butacas" numeric,
  	"quien" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "ajustes_venta" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"venta_activa" boolean DEFAULT false,
  	"canales_web" boolean DEFAULT true,
  	"canales_mostrador" boolean DEFAULT true,
  	"plazos_minutos_reserva" numeric DEFAULT 10 NOT NULL,
  	"plazos_web_hasta_minutos_antes" numeric DEFAULT 15 NOT NULL,
  	"plazos_tope_butacas" numeric DEFAULT 8 NOT NULL,
  	"plazos_mostrador_con_pelicula_empezada" boolean DEFAULT true,
  	"devoluciones_dias_arrepentimiento" numeric DEFAULT 10 NOT NULL,
  	"devoluciones_politica_cine" boolean DEFAULT true,
  	"devoluciones_horas_politica_cine" numeric DEFAULT 4,
  	"responsable_razon_social" varchar,
  	"responsable_domicilio" varchar,
  	"responsable_email" varchar,
  	"responsable_telefono" varchar,
  	"textos_condiciones" varchar,
  	"textos_arrepentimiento" varchar,
  	"textos_datos_personales" varchar,
  	"version_condiciones" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "funciones" ADD COLUMN "sala_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "salas_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "cines_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "planos_sala_id" integer;
  ALTER TABLE "salas_formatos" ADD CONSTRAINT "salas_formatos_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."salas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "salas" ADD CONSTRAINT "salas_cine_id_cines_id_fk" FOREIGN KEY ("cine_id") REFERENCES "public"."cines"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "planos_sala" ADD CONSTRAINT "planos_sala_sala_id_salas_id_fk" FOREIGN KEY ("sala_id") REFERENCES "public"."salas"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "salas_formatos_order_idx" ON "salas_formatos" USING btree ("order");
  CREATE INDEX "salas_formatos_parent_idx" ON "salas_formatos" USING btree ("parent_id");
  CREATE INDEX "salas_cine_idx" ON "salas" USING btree ("cine_id");
  CREATE INDEX "salas_updated_at_idx" ON "salas" USING btree ("updated_at");
  CREATE INDEX "salas_created_at_idx" ON "salas" USING btree ("created_at");
  CREATE INDEX "cines_updated_at_idx" ON "cines" USING btree ("updated_at");
  CREATE INDEX "cines_created_at_idx" ON "cines" USING btree ("created_at");
  CREATE INDEX "planos_sala_sala_idx" ON "planos_sala" USING btree ("sala_id");
  CREATE INDEX "planos_sala_updated_at_idx" ON "planos_sala" USING btree ("updated_at");
  CREATE INDEX "planos_sala_created_at_idx" ON "planos_sala" USING btree ("created_at");
  CREATE UNIQUE INDEX "sala_version_idx" ON "planos_sala" USING btree ("sala_id","version");
  ALTER TABLE "funciones" ADD CONSTRAINT "funciones_sala_id_salas_id_fk" FOREIGN KEY ("sala_id") REFERENCES "public"."salas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_salas_fk" FOREIGN KEY ("salas_id") REFERENCES "public"."salas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cines_fk" FOREIGN KEY ("cines_id") REFERENCES "public"."cines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_planos_sala_fk" FOREIGN KEY ("planos_sala_id") REFERENCES "public"."planos_sala"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "funciones_sala_idx" ON "funciones" USING btree ("sala_id");
  CREATE INDEX "payload_locked_documents_rels_salas_id_idx" ON "payload_locked_documents_rels" USING btree ("salas_id");
  CREATE INDEX "payload_locked_documents_rels_cines_id_idx" ON "payload_locked_documents_rels" USING btree ("cines_id");
  CREATE INDEX "payload_locked_documents_rels_planos_sala_id_idx" ON "payload_locked_documents_rels" USING btree ("planos_sala_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "salas_formatos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "salas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "planos_sala" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ajustes_venta" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "salas_formatos" CASCADE;
  DROP TABLE "salas" CASCADE;
  DROP TABLE "cines" CASCADE;
  DROP TABLE "planos_sala" CASCADE;
  DROP TABLE "ajustes_venta" CASCADE;
  ALTER TABLE "funciones" DROP CONSTRAINT "funciones_sala_id_salas_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_salas_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_cines_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_planos_sala_fk";
  
  DROP INDEX "funciones_sala_idx";
  DROP INDEX "payload_locked_documents_rels_salas_id_idx";
  DROP INDEX "payload_locked_documents_rels_cines_id_idx";
  DROP INDEX "payload_locked_documents_rels_planos_sala_id_idx";
  ALTER TABLE "funciones" DROP COLUMN "sala_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "salas_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "cines_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "planos_sala_id";
  DROP TYPE "public"."enum_salas_formatos";`)
}

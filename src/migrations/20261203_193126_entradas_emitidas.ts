import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_entradas_estado" AS ENUM('valida', 'usada', 'devuelta');
  CREATE TABLE "entradas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"orden_id" integer NOT NULL,
  	"funcion_id" integer,
  	"butaca" varchar NOT NULL,
  	"codigo" varchar NOT NULL,
  	"estado" "enum_entradas_estado" NOT NULL,
  	"ingreso" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "ordenes" ADD COLUMN "codigo" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "entradas_id" integer;
  ALTER TABLE "entradas" ADD CONSTRAINT "entradas_orden_id_ordenes_id_fk" FOREIGN KEY ("orden_id") REFERENCES "public"."ordenes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "entradas" ADD CONSTRAINT "entradas_funcion_id_funciones_id_fk" FOREIGN KEY ("funcion_id") REFERENCES "public"."funciones"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "entradas_orden_idx" ON "entradas" USING btree ("orden_id");
  CREATE INDEX "entradas_funcion_idx" ON "entradas" USING btree ("funcion_id");
  CREATE UNIQUE INDEX "entradas_codigo_idx" ON "entradas" USING btree ("codigo");
  CREATE INDEX "entradas_estado_idx" ON "entradas" USING btree ("estado");
  CREATE INDEX "entradas_updated_at_idx" ON "entradas" USING btree ("updated_at");
  CREATE INDEX "entradas_created_at_idx" ON "entradas" USING btree ("created_at");
  CREATE UNIQUE INDEX "orden_butaca_idx" ON "entradas" USING btree ("orden_id","butaca");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_entradas_fk" FOREIGN KEY ("entradas_id") REFERENCES "public"."entradas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "ordenes_codigo_idx" ON "ordenes" USING btree ("codigo");
  CREATE INDEX "payload_locked_documents_rels_entradas_id_idx" ON "payload_locked_documents_rels" USING btree ("entradas_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "entradas" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "entradas" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_entradas_fk";
  
  DROP INDEX "ordenes_codigo_idx";
  DROP INDEX "payload_locked_documents_rels_entradas_id_idx";
  ALTER TABLE "ordenes" DROP COLUMN "codigo";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "entradas_id";
  DROP TYPE "public"."enum_entradas_estado";`)
}

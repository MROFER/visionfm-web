import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_listas_precios_formatos" AS ENUM('2d', '3d');
  CREATE TABLE "tipos_entrada" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"butacas" numeric DEFAULT 1 NOT NULL,
  	"canales_web" boolean DEFAULT true,
  	"canales_mostrador" boolean DEFAULT true,
  	"pide_codigo" boolean DEFAULT false,
  	"codigos" varchar,
  	"en_venta" boolean DEFAULT true,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "listas_precios_formatos" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_listas_precios_formatos",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "listas_precios_precios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tipo_id" integer NOT NULL,
  	"precio" numeric NOT NULL
  );
  
  CREATE TABLE "listas_precios" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"en_uso" boolean DEFAULT true,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "funciones" ADD COLUMN "lista_precios_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "tipos_entrada_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "listas_precios_id" integer;
  ALTER TABLE "listas_precios_formatos" ADD CONSTRAINT "listas_precios_formatos_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."listas_precios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "listas_precios_precios" ADD CONSTRAINT "listas_precios_precios_tipo_id_tipos_entrada_id_fk" FOREIGN KEY ("tipo_id") REFERENCES "public"."tipos_entrada"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "listas_precios_precios" ADD CONSTRAINT "listas_precios_precios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."listas_precios"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "tipos_entrada_nombre_idx" ON "tipos_entrada" USING btree ("nombre");
  CREATE INDEX "tipos_entrada_updated_at_idx" ON "tipos_entrada" USING btree ("updated_at");
  CREATE INDEX "tipos_entrada_created_at_idx" ON "tipos_entrada" USING btree ("created_at");
  CREATE INDEX "listas_precios_formatos_order_idx" ON "listas_precios_formatos" USING btree ("order");
  CREATE INDEX "listas_precios_formatos_parent_idx" ON "listas_precios_formatos" USING btree ("parent_id");
  CREATE INDEX "listas_precios_precios_order_idx" ON "listas_precios_precios" USING btree ("_order");
  CREATE INDEX "listas_precios_precios_parent_id_idx" ON "listas_precios_precios" USING btree ("_parent_id");
  CREATE INDEX "listas_precios_precios_tipo_idx" ON "listas_precios_precios" USING btree ("tipo_id");
  CREATE INDEX "listas_precios_updated_at_idx" ON "listas_precios" USING btree ("updated_at");
  CREATE INDEX "listas_precios_created_at_idx" ON "listas_precios" USING btree ("created_at");
  ALTER TABLE "funciones" ADD CONSTRAINT "funciones_lista_precios_id_listas_precios_id_fk" FOREIGN KEY ("lista_precios_id") REFERENCES "public"."listas_precios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tipos_entrada_fk" FOREIGN KEY ("tipos_entrada_id") REFERENCES "public"."tipos_entrada"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_listas_precios_fk" FOREIGN KEY ("listas_precios_id") REFERENCES "public"."listas_precios"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "funciones_lista_precios_idx" ON "funciones" USING btree ("lista_precios_id");
  CREATE INDEX "payload_locked_documents_rels_tipos_entrada_id_idx" ON "payload_locked_documents_rels" USING btree ("tipos_entrada_id");
  CREATE INDEX "payload_locked_documents_rels_listas_precios_id_idx" ON "payload_locked_documents_rels" USING btree ("listas_precios_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tipos_entrada" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "listas_precios_formatos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "listas_precios_precios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "listas_precios" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "tipos_entrada" CASCADE;
  DROP TABLE "listas_precios_formatos" CASCADE;
  DROP TABLE "listas_precios_precios" CASCADE;
  DROP TABLE "listas_precios" CASCADE;
  ALTER TABLE "funciones" DROP CONSTRAINT "funciones_lista_precios_id_listas_precios_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_tipos_entrada_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_listas_precios_fk";
  
  DROP INDEX "funciones_lista_precios_idx";
  DROP INDEX "payload_locked_documents_rels_tipos_entrada_id_idx";
  DROP INDEX "payload_locked_documents_rels_listas_precios_id_idx";
  ALTER TABLE "funciones" DROP COLUMN "lista_precios_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "tipos_entrada_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "listas_precios_id";
  DROP TYPE "public"."enum_listas_precios_formatos";`)
}

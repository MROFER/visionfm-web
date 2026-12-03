import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_ordenes_estado" AS ENUM('pendiente', 'pagada', 'rechazada', 'vencida', 'anulada', 'aDevolver', 'devuelta');
  CREATE TYPE "public"."enum_ordenes_canal" AS ENUM('web', 'mostrador');
  CREATE TABLE "ordenes_renglones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tipo_id" integer NOT NULL,
  	"nombre" varchar NOT NULL,
  	"precio" numeric NOT NULL,
  	"cantidad" numeric NOT NULL,
  	"butacas" numeric NOT NULL,
  	"subtotal" numeric NOT NULL
  );
  
  CREATE TABLE "ordenes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"estado" "enum_ordenes_estado" NOT NULL,
  	"canal" "enum_ordenes_canal" NOT NULL,
  	"funcion_id" integer,
  	"reserva" varchar NOT NULL,
  	"clave" varchar NOT NULL,
  	"version" numeric NOT NULL,
  	"total" numeric NOT NULL,
  	"comprador_nombre" varchar NOT NULL,
  	"comprador_email" varchar NOT NULL,
  	"comprador_telefono" varchar,
  	"condiciones" numeric,
  	"copia_titulo" varchar,
  	"copia_inicio" timestamp(3) with time zone,
  	"copia_sala" varchar,
  	"vence" timestamp(3) with time zone,
  	"pago_cobrador" varchar,
  	"pago_cobro" varchar,
  	"pago_operacion" varchar,
  	"pago_estado" varchar,
  	"pago_monto" numeric,
  	"pago_fecha" timestamp(3) with time zone,
  	"pagada_en" timestamp(3) with time zone,
  	"devolucion_motivo" varchar,
  	"devolucion_fecha" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "ordenes_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "butacas_tomadas" ADD COLUMN "orden_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "ordenes_id" integer;
  ALTER TABLE "ordenes_renglones" ADD CONSTRAINT "ordenes_renglones_tipo_id_tipos_entrada_id_fk" FOREIGN KEY ("tipo_id") REFERENCES "public"."tipos_entrada"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ordenes_renglones" ADD CONSTRAINT "ordenes_renglones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ordenes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_funcion_id_funciones_id_fk" FOREIGN KEY ("funcion_id") REFERENCES "public"."funciones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ordenes_texts" ADD CONSTRAINT "ordenes_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."ordenes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ordenes_renglones_order_idx" ON "ordenes_renglones" USING btree ("_order");
  CREATE INDEX "ordenes_renglones_parent_id_idx" ON "ordenes_renglones" USING btree ("_parent_id");
  CREATE INDEX "ordenes_renglones_tipo_idx" ON "ordenes_renglones" USING btree ("tipo_id");
  CREATE INDEX "ordenes_estado_idx" ON "ordenes" USING btree ("estado");
  CREATE INDEX "ordenes_funcion_idx" ON "ordenes" USING btree ("funcion_id");
  CREATE INDEX "ordenes_reserva_idx" ON "ordenes" USING btree ("reserva");
  CREATE INDEX "ordenes_comprador_comprador_nombre_idx" ON "ordenes" USING btree ("comprador_nombre");
  CREATE INDEX "ordenes_comprador_comprador_email_idx" ON "ordenes" USING btree ("comprador_email");
  CREATE INDEX "ordenes_vence_idx" ON "ordenes" USING btree ("vence");
  CREATE INDEX "ordenes_pago_pago_operacion_idx" ON "ordenes" USING btree ("pago_operacion");
  CREATE INDEX "ordenes_updated_at_idx" ON "ordenes" USING btree ("updated_at");
  CREATE INDEX "ordenes_created_at_idx" ON "ordenes" USING btree ("created_at");
  CREATE INDEX "ordenes_texts_order_parent" ON "ordenes_texts" USING btree ("order","parent_id");
  ALTER TABLE "butacas_tomadas" ADD CONSTRAINT "butacas_tomadas_orden_id_ordenes_id_fk" FOREIGN KEY ("orden_id") REFERENCES "public"."ordenes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ordenes_fk" FOREIGN KEY ("ordenes_id") REFERENCES "public"."ordenes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "butacas_tomadas_orden_idx" ON "butacas_tomadas" USING btree ("orden_id");
  CREATE INDEX "payload_locked_documents_rels_ordenes_id_idx" ON "payload_locked_documents_rels" USING btree ("ordenes_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ordenes_renglones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ordenes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ordenes_texts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "ordenes_renglones" CASCADE;
  DROP TABLE "ordenes" CASCADE;
  DROP TABLE "ordenes_texts" CASCADE;
  ALTER TABLE "butacas_tomadas" DROP CONSTRAINT "butacas_tomadas_orden_id_ordenes_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_ordenes_fk";
  
  DROP INDEX "butacas_tomadas_orden_idx";
  DROP INDEX "payload_locked_documents_rels_ordenes_id_idx";
  ALTER TABLE "butacas_tomadas" DROP COLUMN "orden_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "ordenes_id";
  DROP TYPE "public"."enum_ordenes_estado";
  DROP TYPE "public"."enum_ordenes_canal";`)
}

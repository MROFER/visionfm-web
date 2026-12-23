import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Módulo de entradas 0.3 (23/12/2026): las entradas que elige cada función, los tipos de funciones
// especiales y la boletería (quién vendió, con qué medio, sin datos obligatorios del comprador, y
// entradas anuladas)
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_ordenes_pago_medio" AS ENUM('efectivo', 'tarjeta', 'transferencia');
  ALTER TYPE "public"."enum_entradas_estado" ADD VALUE 'anulada';
  CREATE TABLE "funciones_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tipos_entrada_id" integer
  );
  
  ALTER TABLE "ordenes" ALTER COLUMN "comprador_nombre" DROP NOT NULL;
  ALTER TABLE "ordenes" ALTER COLUMN "comprador_email" DROP NOT NULL;
  ALTER TABLE "tipos_entrada" ADD COLUMN "especial" boolean DEFAULT false;
  ALTER TABLE "ordenes" ADD COLUMN "vendedor_id" integer;
  ALTER TABLE "ordenes" ADD COLUMN "pago_medio" "enum_ordenes_pago_medio";
  ALTER TABLE "funciones_rels" ADD CONSTRAINT "funciones_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."funciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funciones_rels" ADD CONSTRAINT "funciones_rels_tipos_entrada_fk" FOREIGN KEY ("tipos_entrada_id") REFERENCES "public"."tipos_entrada"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "funciones_rels_order_idx" ON "funciones_rels" USING btree ("order");
  CREATE INDEX "funciones_rels_parent_idx" ON "funciones_rels" USING btree ("parent_id");
  CREATE INDEX "funciones_rels_path_idx" ON "funciones_rels" USING btree ("path");
  CREATE INDEX "funciones_rels_tipos_entrada_id_idx" ON "funciones_rels" USING btree ("tipos_entrada_id");
  ALTER TABLE "ordenes" ADD CONSTRAINT "ordenes_vendedor_id_usuarios_id_fk" FOREIGN KEY ("vendedor_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "ordenes_vendedor_idx" ON "ordenes" USING btree ("vendedor_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Lo que la versión anterior no conoce: las entradas anuladas quedan devueltas y las ventas del
  // mostrador sin nombre ni email, con uno vacío
  await db.execute(sql`
  UPDATE "entradas" SET "estado" = 'devuelta' WHERE "estado" = 'anulada';
  UPDATE "ordenes" SET "comprador_nombre" = '' WHERE "comprador_nombre" IS NULL;
  UPDATE "ordenes" SET "comprador_email" = '' WHERE "comprador_email" IS NULL;
  ALTER TABLE "funciones_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "funciones_rels" CASCADE;
  ALTER TABLE "ordenes" DROP CONSTRAINT "ordenes_vendedor_id_usuarios_id_fk";
  
  ALTER TABLE "entradas" ALTER COLUMN "estado" SET DATA TYPE text;
  DROP TYPE "public"."enum_entradas_estado";
  CREATE TYPE "public"."enum_entradas_estado" AS ENUM('valida', 'usada', 'devuelta');
  ALTER TABLE "entradas" ALTER COLUMN "estado" SET DATA TYPE "public"."enum_entradas_estado" USING "estado"::"public"."enum_entradas_estado";
  DROP INDEX "ordenes_vendedor_idx";
  ALTER TABLE "ordenes" ALTER COLUMN "comprador_nombre" SET NOT NULL;
  ALTER TABLE "ordenes" ALTER COLUMN "comprador_email" SET NOT NULL;
  ALTER TABLE "tipos_entrada" DROP COLUMN "especial";
  ALTER TABLE "ordenes" DROP COLUMN "vendedor_id";
  ALTER TABLE "ordenes" DROP COLUMN "pago_medio";
  DROP TYPE "public"."enum_ordenes_pago_medio";`)
}

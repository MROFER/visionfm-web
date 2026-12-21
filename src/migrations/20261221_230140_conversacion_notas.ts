import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// La conversación interna de cada nota y la firma que elige quien la escribe (21/12/2026)
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_noticias_firma" AS ENUM('autor', 'redaccion');
  CREATE TYPE "public"."enum__noticias_v_version_firma" AS ENUM('autor', 'redaccion');
  CREATE TYPE "public"."enum_conversacion_notas_tipo" AS ENUM('mensaje', 'creo', 'envio', 'reenvio', 'correccion', 'devolvio', 'publico');
  CREATE TABLE "conversacion_notas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nota_id" integer NOT NULL,
  	"autor_id" integer,
  	"tipo" "enum_conversacion_notas_tipo" DEFAULT 'mensaje' NOT NULL,
  	"texto" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE "conversacion_notas_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"usuarios_id" integer
  );
  ALTER TABLE "noticias" ADD COLUMN "firma" "enum_noticias_firma" DEFAULT 'autor';
  ALTER TABLE "_noticias_v" ADD COLUMN "version_firma" "enum__noticias_v_version_firma" DEFAULT 'autor';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "conversacion_notas_id" integer;
  ALTER TABLE "conversacion_notas" ADD CONSTRAINT "conversacion_notas_nota_id_noticias_id_fk" FOREIGN KEY ("nota_id") REFERENCES "public"."noticias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "conversacion_notas" ADD CONSTRAINT "conversacion_notas_autor_id_usuarios_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "conversacion_notas_rels" ADD CONSTRAINT "conversacion_notas_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."conversacion_notas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "conversacion_notas_rels" ADD CONSTRAINT "conversacion_notas_rels_usuarios_fk" FOREIGN KEY ("usuarios_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "conversacion_notas_nota_idx" ON "conversacion_notas" USING btree ("nota_id");
  CREATE INDEX "conversacion_notas_autor_idx" ON "conversacion_notas" USING btree ("autor_id");
  CREATE INDEX "conversacion_notas_updated_at_idx" ON "conversacion_notas" USING btree ("updated_at");
  CREATE INDEX "conversacion_notas_created_at_idx" ON "conversacion_notas" USING btree ("created_at");
  CREATE INDEX "conversacion_notas_rels_order_idx" ON "conversacion_notas_rels" USING btree ("order");
  CREATE INDEX "conversacion_notas_rels_parent_idx" ON "conversacion_notas_rels" USING btree ("parent_id");
  CREATE INDEX "conversacion_notas_rels_path_idx" ON "conversacion_notas_rels" USING btree ("path");
  CREATE INDEX "conversacion_notas_rels_usuarios_id_idx" ON "conversacion_notas_rels" USING btree ("usuarios_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_conversacion_notas_fk" FOREIGN KEY ("conversacion_notas_id") REFERENCES "public"."conversacion_notas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_conversacion_notas_id_idx" ON "payload_locked_documents_rels" USING btree ("conversacion_notas_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_conversacion_notas_fk";
  DROP INDEX "payload_locked_documents_rels_conversacion_notas_id_idx";
  DROP TABLE "conversacion_notas_rels" CASCADE;
  DROP TABLE "conversacion_notas" CASCADE;
  ALTER TABLE "noticias" DROP COLUMN "firma";
  ALTER TABLE "_noticias_v" DROP COLUMN "version_firma";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "conversacion_notas_id";
  DROP TYPE "public"."enum_noticias_firma";
  DROP TYPE "public"."enum__noticias_v_version_firma";
  DROP TYPE "public"."enum_conversacion_notas_tipo";`)
}

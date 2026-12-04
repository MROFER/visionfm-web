import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_historial_avisos_area" AS ENUM('noticias', 'publi', 'mensajes');
  CREATE TABLE "historial_avisos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"usuario_id" integer NOT NULL,
  	"clave" varchar NOT NULL,
  	"area" "enum_historial_avisos_area" NOT NULL,
  	"antes" varchar NOT NULL,
  	"destacado" varchar,
  	"despues" varchar,
  	"etiqueta" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"fecha" timestamp(3) with time zone NOT NULL,
  	"resuelto" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "historial_avisos_id" integer;
  ALTER TABLE "historial_avisos" ADD CONSTRAINT "historial_avisos_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "historial_avisos_usuario_idx" ON "historial_avisos" USING btree ("usuario_id");
  CREATE INDEX "historial_avisos_clave_idx" ON "historial_avisos" USING btree ("clave");
  CREATE INDEX "historial_avisos_fecha_idx" ON "historial_avisos" USING btree ("fecha");
  CREATE INDEX "historial_avisos_resuelto_idx" ON "historial_avisos" USING btree ("resuelto");
  CREATE INDEX "historial_avisos_updated_at_idx" ON "historial_avisos" USING btree ("updated_at");
  CREATE INDEX "historial_avisos_created_at_idx" ON "historial_avisos" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_historial_avisos_fk" FOREIGN KEY ("historial_avisos_id") REFERENCES "public"."historial_avisos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_historial_avisos_id_idx" ON "payload_locked_documents_rels" USING btree ("historial_avisos_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "historial_avisos" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "historial_avisos" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_historial_avisos_fk";
  
  DROP INDEX "payload_locked_documents_rels_historial_avisos_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "historial_avisos_id";
  DROP TYPE "public"."enum_historial_avisos_area";`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "anuncios_clics_hora" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hora" timestamp(3) with time zone NOT NULL,
  	"clics" numeric DEFAULT 0 NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "anuncios_clics_hora_id" integer;
  CREATE UNIQUE INDEX "anuncios_clics_hora_hora_idx" ON "anuncios_clics_hora" USING btree ("hora");
  CREATE INDEX "anuncios_clics_hora_updated_at_idx" ON "anuncios_clics_hora" USING btree ("updated_at");
  CREATE INDEX "anuncios_clics_hora_created_at_idx" ON "anuncios_clics_hora" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_anuncios_clics_hora_fk" FOREIGN KEY ("anuncios_clics_hora_id") REFERENCES "public"."anuncios_clics_hora"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_anuncios_clics_hora_id_idx" ON "payload_locked_documents_rels" USING btree ("anuncios_clics_hora_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "anuncios_clics_hora" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "anuncios_clics_hora" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_anuncios_clics_hora_fk";
  
  DROP INDEX "payload_locked_documents_rels_anuncios_clics_hora_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "anuncios_clics_hora_id";`)
}

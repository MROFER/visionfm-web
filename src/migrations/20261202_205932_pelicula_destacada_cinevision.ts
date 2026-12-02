import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "portada_cinevision" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"pelicula_destacada_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  -- La película elegida pasa de la portada de Noticias a la de Cinevisión
  INSERT INTO "portada_cinevision" ("pelicula_destacada_id", "updated_at", "created_at")
  SELECT "pelicula_destacada_id", now(), now() FROM "portada" WHERE "pelicula_destacada_id" IS NOT NULL LIMIT 1;
  
  ALTER TABLE "portada" DROP CONSTRAINT "portada_pelicula_destacada_id_peliculas_id_fk";
  
  DROP INDEX "portada_pelicula_destacada_idx";
  ALTER TABLE "portada_cinevision" ADD CONSTRAINT "portada_cinevision_pelicula_destacada_id_peliculas_id_fk" FOREIGN KEY ("pelicula_destacada_id") REFERENCES "public"."peliculas"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "portada_cinevision_pelicula_destacada_idx" ON "portada_cinevision" USING btree ("pelicula_destacada_id");
  ALTER TABLE "portada" DROP COLUMN "pelicula_destacada_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "portada" ADD COLUMN "pelicula_destacada_id" integer;
  UPDATE "portada" SET "pelicula_destacada_id" = (SELECT "pelicula_destacada_id" FROM "portada_cinevision" LIMIT 1);
  ALTER TABLE "portada_cinevision" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "portada_cinevision" CASCADE;
  ALTER TABLE "portada" ADD CONSTRAINT "portada_pelicula_destacada_id_peliculas_id_fk" FOREIGN KEY ("pelicula_destacada_id") REFERENCES "public"."peliculas"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "portada_pelicula_destacada_idx" ON "portada" USING btree ("pelicula_destacada_id");`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Hasta 3 películas destacadas en el Inicio, en orden (23/12/2026). La que estaba elegida pasa a ser la primera
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "portada_cinevision_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"peliculas_id" integer
  );
  ALTER TABLE "portada_cinevision_rels" ADD CONSTRAINT "portada_cinevision_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portada_cinevision"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_cinevision_rels" ADD CONSTRAINT "portada_cinevision_rels_peliculas_fk" FOREIGN KEY ("peliculas_id") REFERENCES "public"."peliculas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "portada_cinevision_rels_order_idx" ON "portada_cinevision_rels" USING btree ("order");
  CREATE INDEX "portada_cinevision_rels_parent_idx" ON "portada_cinevision_rels" USING btree ("parent_id");
  CREATE INDEX "portada_cinevision_rels_path_idx" ON "portada_cinevision_rels" USING btree ("path");
  CREATE INDEX "portada_cinevision_rels_peliculas_id_idx" ON "portada_cinevision_rels" USING btree ("peliculas_id");
  INSERT INTO "portada_cinevision_rels" ("order", "parent_id", "path", "peliculas_id")
  SELECT 1, "id", 'peliculasDestacadas', "pelicula_destacada_id" FROM "portada_cinevision" WHERE "pelicula_destacada_id" IS NOT NULL;
  ALTER TABLE "portada_cinevision" DROP CONSTRAINT "portada_cinevision_pelicula_destacada_id_peliculas_id_fk";
  DROP INDEX "portada_cinevision_pelicula_destacada_idx";
  ALTER TABLE "portada_cinevision" DROP COLUMN "pelicula_destacada_id";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "portada_cinevision" ADD COLUMN "pelicula_destacada_id" integer;
  UPDATE "portada_cinevision" p SET "pelicula_destacada_id" = r."peliculas_id"
  FROM "portada_cinevision_rels" r WHERE r."parent_id" = p."id" AND r."order" = 1;
  ALTER TABLE "portada_cinevision" ADD CONSTRAINT "portada_cinevision_pelicula_destacada_id_peliculas_id_fk" FOREIGN KEY ("pelicula_destacada_id") REFERENCES "public"."peliculas"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "portada_cinevision_pelicula_destacada_idx" ON "portada_cinevision" USING btree ("pelicula_destacada_id");
  DROP TABLE "portada_cinevision_rels" CASCADE;`)
}

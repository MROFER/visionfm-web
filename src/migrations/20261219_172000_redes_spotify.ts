import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Spotify entre las redes de Ajustes (19/12/2026): la radio tiene sus programas en Spotify.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_ajustes_redes_red" ADD VALUE 'spotify';`)
}

// Postgres no saca un valor de un enum: se arma el tipo de nuevo, sin Spotify y sin las filas que lo usan.
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DELETE FROM "ajustes_redes" WHERE "red" = 'spotify';
  ALTER TABLE "ajustes_redes" ALTER COLUMN "red" SET DATA TYPE text;
  DROP TYPE "public"."enum_ajustes_redes_red";
  CREATE TYPE "public"."enum_ajustes_redes_red" AS ENUM('instagram', 'facebook', 'x', 'youtube', 'tiktok', 'whatsapp');
  ALTER TABLE "ajustes_redes" ALTER COLUMN "red" SET DATA TYPE "public"."enum_ajustes_redes_red" USING "red"::"public"."enum_ajustes_redes_red";`)
}

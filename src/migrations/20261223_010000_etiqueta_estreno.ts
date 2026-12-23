import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// La etiqueta de la película en su primera semana: Estreno, Reestreno o ninguna (22/12/2026). Las que
// ya están quedan como Estreno, que es lo que mostraban
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_peliculas_etiqueta_estreno" AS ENUM('estreno', 'reestreno', 'sin');
  CREATE TYPE "public"."enum__peliculas_v_version_etiqueta_estreno" AS ENUM('estreno', 'reestreno', 'sin');
  ALTER TABLE "peliculas" ADD COLUMN "etiqueta_estreno" "enum_peliculas_etiqueta_estreno" DEFAULT 'estreno';
  ALTER TABLE "_peliculas_v" ADD COLUMN "version_etiqueta_estreno" "enum__peliculas_v_version_etiqueta_estreno" DEFAULT 'estreno';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" DROP COLUMN "etiqueta_estreno";
  ALTER TABLE "_peliculas_v" DROP COLUMN "version_etiqueta_estreno";
  DROP TYPE "public"."enum_peliculas_etiqueta_estreno";
  DROP TYPE "public"."enum__peliculas_v_version_etiqueta_estreno";`)
}

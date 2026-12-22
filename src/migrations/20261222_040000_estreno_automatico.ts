import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// "Estreno" se calcula con la fecha de estreno: la etiqueta va la primera semana desde esa fecha. La
// casilla de antes podía contradecir la fecha (22/12/2026)
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" DROP COLUMN "es_estreno";
  ALTER TABLE "_peliculas_v" DROP COLUMN "version_es_estreno";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" ADD COLUMN "es_estreno" boolean;
  ALTER TABLE "_peliculas_v" ADD COLUMN "version_es_estreno" boolean;`)
}

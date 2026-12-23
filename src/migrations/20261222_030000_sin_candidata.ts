import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Sin "Candidata a destacada" en las notas: la portada se elige con la estrella de la lista, y las
// secciones y la cinta del celular muestran las últimas publicadas (22/12/2026)
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "noticias" DROP COLUMN "destacada";
  ALTER TABLE "_noticias_v" DROP COLUMN "version_destacada";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "noticias" ADD COLUMN "destacada" boolean;
  ALTER TABLE "_noticias_v" ADD COLUMN "version_destacada" boolean;`)
}

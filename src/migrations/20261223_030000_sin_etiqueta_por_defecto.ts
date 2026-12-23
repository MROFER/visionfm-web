import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// La etiqueta de una película nueva viene en Sin etiqueta (22/12/2026), para que una película vieja
// cargada sin tocar nada no quede como estreno. Las que ya están no cambian
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" ALTER COLUMN "etiqueta_estreno" SET DEFAULT 'sin';
  ALTER TABLE "_peliculas_v" ALTER COLUMN "version_etiqueta_estreno" SET DEFAULT 'sin';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" ALTER COLUMN "etiqueta_estreno" SET DEFAULT 'estreno';
  ALTER TABLE "_peliculas_v" ALTER COLUMN "version_etiqueta_estreno" SET DEFAULT 'estreno';`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Cada entrevista puede tener su enlace en Spotify y en YouTube (19/12/2026)
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "entrevistas" ADD COLUMN "spotify" varchar;
  ALTER TABLE "entrevistas" ADD COLUMN "youtube" varchar;
  ALTER TABLE "_entrevistas_v" ADD COLUMN "version_spotify" varchar;
  ALTER TABLE "_entrevistas_v" ADD COLUMN "version_youtube" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "entrevistas" DROP COLUMN "spotify";
  ALTER TABLE "entrevistas" DROP COLUMN "youtube";
  ALTER TABLE "_entrevistas_v" DROP COLUMN "version_spotify";
  ALTER TABLE "_entrevistas_v" DROP COLUMN "version_youtube";`)
}

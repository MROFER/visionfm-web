import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// El título de la entrevista, armado con a quién entrevistaron y de qué hablaron (21/12/2026)
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "entrevistas" ADD COLUMN "titulo" varchar;
  ALTER TABLE "_entrevistas_v" ADD COLUMN "version_titulo" varchar;
  UPDATE "entrevistas" SET "titulo" = concat_ws(': ', nullif(trim("entrevistado"), ''), nullif(trim("tema"), ''));
  UPDATE "_entrevistas_v" SET "version_titulo" = concat_ws(': ', nullif(trim("version_entrevistado"), ''), nullif(trim("version_tema"), ''));`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "entrevistas" DROP COLUMN "titulo";
  ALTER TABLE "_entrevistas_v" DROP COLUMN "version_titulo";`)
}

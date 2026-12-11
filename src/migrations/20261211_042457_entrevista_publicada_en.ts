import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Cada entrevista guarda cuándo se publicó por primera vez: de ahí sale la hora del archivo. Las que ya
 * estaban publicadas toman el momento en que se crearon.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "entrevistas" ADD COLUMN "publicada_en" timestamp(3) with time zone;
  ALTER TABLE "_entrevistas_v" ADD COLUMN "version_publicada_en" timestamp(3) with time zone;
  UPDATE "entrevistas" SET "publicada_en" = "created_at" WHERE "_status" = 'published';
  UPDATE "_entrevistas_v" v SET "version_publicada_en" = e."publicada_en"
    FROM "entrevistas" e WHERE v."parent_id" = e."id" AND e."publicada_en" IS NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "entrevistas" DROP COLUMN "publicada_en";
  ALTER TABLE "_entrevistas_v" DROP COLUMN "version_publicada_en";`)
}

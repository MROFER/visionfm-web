import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Cada programa puede tener su logo: va chico y redondo junto al nombre del programa, en el reproductor
 * de entrevistas de web. Sin logo se usa la foto del programa.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "programas" ADD COLUMN "logo_id" integer;
  ALTER TABLE "programas" ADD CONSTRAINT "programas_logo_id_medios_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."medios"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "programas_logo_idx" ON "programas" USING btree ("logo_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "programas" DROP CONSTRAINT "programas_logo_id_medios_id_fk";
  DROP INDEX "programas_logo_idx";
  ALTER TABLE "programas" DROP COLUMN "logo_id";`)
}

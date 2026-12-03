import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "funciones" ADD COLUMN "borrador" boolean DEFAULT false;
  CREATE INDEX "funciones_borrador_idx" ON "funciones" USING btree ("borrador");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "funciones_borrador_idx";
  ALTER TABLE "funciones" DROP COLUMN "borrador";`)
}

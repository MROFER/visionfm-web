import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Hay un solo cine, Cinevisión, y el panel ya no lo muestra: queda creado de fábrica, y si había uno
// cargado con otro nombre, pasa a llamarse así. La dirección deja de ser obligatoria.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cines" ALTER COLUMN "direccion" DROP NOT NULL;
   INSERT INTO "cines" ("nombre") SELECT 'Cinevisión' WHERE NOT EXISTS (SELECT 1 FROM "cines");
   UPDATE "cines" SET "nombre" = 'Cinevisión' WHERE (SELECT count(*) FROM "cines") = 1;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "cines" SET "direccion" = '' WHERE "direccion" IS NULL;
   ALTER TABLE "cines" ALTER COLUMN "direccion" SET NOT NULL;`)
}

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_usuarios_rol" ADD VALUE 'boleteria';
  ALTER TYPE "public"."enum_usuarios_rol" ADD VALUE 'puerta';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "usuarios" ALTER COLUMN "rol" SET DATA TYPE text;
  DROP TYPE "public"."enum_usuarios_rol";
  CREATE TYPE "public"."enum_usuarios_rol" AS ENUM('owner', 'administrador', 'manager', 'editor', 'periodista', 'colaborador', 'cinevision', 'comercial');
  ALTER TABLE "usuarios" ALTER COLUMN "rol" SET DATA TYPE "public"."enum_usuarios_rol" USING "rol"::"public"."enum_usuarios_rol";`)
}

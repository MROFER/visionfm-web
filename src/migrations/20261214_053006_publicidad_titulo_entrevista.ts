import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Un lugar nuevo de publicidad: en web, a la par de la tarjeta de cada entrevista (14/12/2026). A mano:
// en esta base local no está la venta de entradas y el generador quería borrar sus tablas.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_anuncios_ubicaciones" ADD VALUE 'radio-entrevista-titulo' BEFORE 'radio-entrevista-costado';
  ALTER TYPE "public"."enum_anuncios_metricas_ubicacion" ADD VALUE 'radio-entrevista-titulo' BEFORE 'radio-entrevista-costado';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "anuncios_ubicaciones" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_anuncios_ubicaciones";
  CREATE TYPE "public"."enum_anuncios_ubicaciones" AS ENUM('inicio', 'inicio-noticias', 'inicio-cine', 'inicio-participa', 'radio-en-vivo', 'radio-en-vivo-abajo', 'radio-programacion', 'radio-programacion-abajo', 'radio-entrevistas', 'radio-entrevista', 'radio-entrevista-costado', 'radio-entrevista-abajo', 'noticias-listado', 'noticias-listado-abajo', 'noticias-seccion', 'noticias-seccion-abajo', 'noticias-nota', 'noticias-nota-medio', 'noticias-nota-costado', 'noticias-nota-abajo', 'cinevision', 'cinevision-arriba', 'institucional', 'institucional-formularios');
  ALTER TABLE "anuncios_ubicaciones" ALTER COLUMN "value" SET DATA TYPE "public"."enum_anuncios_ubicaciones" USING "value"::"public"."enum_anuncios_ubicaciones";
  ALTER TABLE "anuncios_metricas" ALTER COLUMN "ubicacion" SET DATA TYPE text;
  DROP TYPE "public"."enum_anuncios_metricas_ubicacion";
  CREATE TYPE "public"."enum_anuncios_metricas_ubicacion" AS ENUM('inicio', 'inicio-noticias', 'inicio-cine', 'inicio-participa', 'radio-en-vivo', 'radio-en-vivo-abajo', 'radio-programacion', 'radio-programacion-abajo', 'radio-entrevistas', 'radio-entrevista', 'radio-entrevista-costado', 'radio-entrevista-abajo', 'noticias-listado', 'noticias-listado-abajo', 'noticias-seccion', 'noticias-seccion-abajo', 'noticias-nota', 'noticias-nota-medio', 'noticias-nota-costado', 'noticias-nota-abajo', 'cinevision', 'cinevision-arriba', 'institucional', 'institucional-formularios');
  ALTER TABLE "anuncios_metricas" ALTER COLUMN "ubicacion" SET DATA TYPE "public"."enum_anuncios_metricas_ubicacion" USING "ubicacion"::"public"."enum_anuncios_metricas_ubicacion";`)
}

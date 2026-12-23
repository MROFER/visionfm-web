import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Las fechas de la película salen de sus funciones publicadas (22/12/2026): la primera, la última y el
// comienzo de la última tanda, que pasa a ser "En cartelera desde". Una tanda nueva empieza cuando pasan
// más de 30 días sin funciones (src/sitio/cinevision/estreno.ts). Las películas sin funciones conservan
// la fecha que tenían.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" ADD COLUMN "primera_funcion" timestamp(3) with time zone;
  ALTER TABLE "peliculas" ADD COLUMN "ultima_funcion" timestamp(3) with time zone;
  ALTER TABLE "_peliculas_v" ADD COLUMN "version_primera_funcion" timestamp(3) with time zone;
  ALTER TABLE "_peliculas_v" ADD COLUMN "version_ultima_funcion" timestamp(3) with time zone;
  WITH f AS (
    SELECT pelicula_id, fecha_hora,
      (fecha_hora AT TIME ZONE 'America/Montevideo')::date AS dia,
      lag((fecha_hora AT TIME ZONE 'America/Montevideo')::date)
        OVER (PARTITION BY pelicula_id ORDER BY fecha_hora) AS dia_anterior
    FROM funciones
    WHERE borrador IS NOT TRUE AND pelicula_id IS NOT NULL
  ), resumen AS (
    SELECT pelicula_id,
      min(fecha_hora) AS primera,
      max(fecha_hora) AS ultima,
      max(fecha_hora) FILTER (WHERE dia_anterior IS NULL OR dia - dia_anterior > 30) AS inicio
    FROM f GROUP BY pelicula_id
  )
  UPDATE peliculas p SET
    primera_funcion = r.primera,
    ultima_funcion = r.ultima,
    fecha_estreno = r.inicio
  FROM resumen r WHERE r.pelicula_id = p.id;
  UPDATE _peliculas_v v SET
    version_fecha_estreno = p.fecha_estreno,
    version_primera_funcion = p.primera_funcion,
    version_ultima_funcion = p.ultima_funcion
  FROM peliculas p WHERE v.parent_id = p.id;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" DROP COLUMN "primera_funcion";
  ALTER TABLE "peliculas" DROP COLUMN "ultima_funcion";
  ALTER TABLE "_peliculas_v" DROP COLUMN "version_primera_funcion";
  ALTER TABLE "_peliculas_v" DROP COLUMN "version_ultima_funcion";`)
}

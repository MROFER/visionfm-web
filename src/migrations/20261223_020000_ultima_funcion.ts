import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// La película guarda su última función publicada, para los filtros "En cartelera" y "Sin funciones" de
// la lista (22/12/2026). La mantiene src/sitio/cinevision/ultimaFuncion.ts
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" ADD COLUMN "ultima_funcion" timestamp(3) with time zone;
  ALTER TABLE "_peliculas_v" ADD COLUMN "version_ultima_funcion" timestamp(3) with time zone;
  UPDATE peliculas p SET ultima_funcion = f.ultima
  FROM (
    SELECT pelicula_id, max(fecha_hora) AS ultima FROM funciones
    WHERE borrador IS NOT TRUE GROUP BY pelicula_id
  ) f WHERE f.pelicula_id = p.id;
  UPDATE _peliculas_v v SET version_ultima_funcion = p.ultima_funcion
  FROM peliculas p WHERE v.parent_id = p.id;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "peliculas" DROP COLUMN "ultima_funcion";
  ALTER TABLE "_peliculas_v" DROP COLUMN "version_ultima_funcion";`)
}

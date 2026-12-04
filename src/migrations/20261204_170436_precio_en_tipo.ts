import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * El precio pasa de las listas de precios a cada tipo de entrada: un precio por formato (2D, 3D) y los
 * días en que se vende. Antes de borrar las listas, cada tipo toma su precio de la lista de ese formato
 * (la en uso y de menor orden, si hubiera varias), y el orden de los tipos pasa al que se arrastra.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_tipos_entrada_dias" AS ENUM('lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom');
  CREATE TABLE "tipos_entrada_dias" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_tipos_entrada_dias",
  	"id" serial PRIMARY KEY NOT NULL
  );
  ALTER TABLE "tipos_entrada" ADD COLUMN "_order" varchar;
  ALTER TABLE "tipos_entrada" ADD COLUMN "precio_2d" numeric;
  ALTER TABLE "tipos_entrada" ADD COLUMN "precio_3d" numeric;
  ALTER TABLE "tipos_entrada_dias" ADD CONSTRAINT "tipos_entrada_dias_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tipos_entrada"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "tipos_entrada_dias_order_idx" ON "tipos_entrada_dias" USING btree ("order");
  CREATE INDEX "tipos_entrada_dias_parent_idx" ON "tipos_entrada_dias" USING btree ("parent_id");
  CREATE INDEX "tipos_entrada__order_idx" ON "tipos_entrada" USING btree ("_order");`)

  // Cada tipo toma el precio de la lista de cada formato. Una lista sin formatos sirve para todos
  for (const formato of ['2d', '3d'] as const)
    await db.execute(sql`
    UPDATE "tipos_entrada" t SET ${sql.raw(`"precio_${formato}"`)} = (
      SELECT p."precio"
      FROM "listas_precios_precios" p
      JOIN "listas_precios" l ON l."id" = p."_parent_id"
      WHERE p."tipo_id" = t."id"
        AND (
          NOT EXISTS (SELECT 1 FROM "listas_precios_formatos" f WHERE f."parent_id" = l."id")
          OR EXISTS (SELECT 1 FROM "listas_precios_formatos" f WHERE f."parent_id" = l."id" AND f."value" = ${formato})
        )
      ORDER BY l."en_uso" DESC NULLS LAST, l."orden", l."id"
      LIMIT 1
    );`)

  // El orden de antes, en las claves que usa la lista que se arrastra: a0, a1… a9, aA… az, b00…
  await db.execute(sql`
  WITH numerados AS (
    SELECT "id", row_number() OVER (ORDER BY "orden", "nombre", "id") - 1 AS n FROM "tipos_entrada"
  ), claves AS (
    SELECT '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' AS c
  )
  UPDATE "tipos_entrada" t SET "_order" = CASE
    WHEN numerados.n < 62 THEN 'a' || substr(claves.c, numerados.n::int + 1, 1)
    ELSE 'b' || substr(claves.c, (numerados.n::int - 62) / 62 + 1, 1) || substr(claves.c, (numerados.n::int - 62) % 62 + 1, 1)
  END
  FROM numerados, claves
  WHERE t."id" = numerados."id";`)

  await db.execute(sql`
  ALTER TABLE "listas_precios_formatos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "listas_precios_precios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "listas_precios" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "listas_precios_formatos" CASCADE;
  DROP TABLE "listas_precios_precios" CASCADE;
  DROP TABLE "listas_precios" CASCADE;
  ALTER TABLE "funciones" DROP CONSTRAINT IF EXISTS "funciones_lista_precios_id_listas_precios_id_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_listas_precios_fk";
  DROP INDEX IF EXISTS "funciones_lista_precios_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_listas_precios_id_idx";
  ALTER TABLE "funciones" DROP COLUMN "lista_precios_id";
  ALTER TABLE "tipos_entrada" DROP COLUMN "orden";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "listas_precios_id";
  DROP TYPE "public"."enum_listas_precios_formatos";`)
}

/** Vuelve las tablas de las listas, vacías: los precios quedan en los tipos hasta que se borren. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_listas_precios_formatos" AS ENUM('2d', '3d');
  CREATE TABLE "listas_precios_formatos" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_listas_precios_formatos",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "listas_precios_precios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tipo_id" integer NOT NULL,
  	"precio" numeric NOT NULL
  );
  
  CREATE TABLE "listas_precios" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"en_uso" boolean DEFAULT true,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "tipos_entrada_dias" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "tipos_entrada_dias" CASCADE;
  DROP INDEX "tipos_entrada__order_idx";
  ALTER TABLE "funciones" ADD COLUMN "lista_precios_id" integer;
  ALTER TABLE "tipos_entrada" ADD COLUMN "orden" numeric DEFAULT 0;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "listas_precios_id" integer;
  ALTER TABLE "listas_precios_formatos" ADD CONSTRAINT "listas_precios_formatos_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."listas_precios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "listas_precios_precios" ADD CONSTRAINT "listas_precios_precios_tipo_id_tipos_entrada_id_fk" FOREIGN KEY ("tipo_id") REFERENCES "public"."tipos_entrada"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "listas_precios_precios" ADD CONSTRAINT "listas_precios_precios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."listas_precios"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "listas_precios_formatos_order_idx" ON "listas_precios_formatos" USING btree ("order");
  CREATE INDEX "listas_precios_formatos_parent_idx" ON "listas_precios_formatos" USING btree ("parent_id");
  CREATE INDEX "listas_precios_precios_order_idx" ON "listas_precios_precios" USING btree ("_order");
  CREATE INDEX "listas_precios_precios_parent_id_idx" ON "listas_precios_precios" USING btree ("_parent_id");
  CREATE INDEX "listas_precios_precios_tipo_idx" ON "listas_precios_precios" USING btree ("tipo_id");
  CREATE INDEX "listas_precios_updated_at_idx" ON "listas_precios" USING btree ("updated_at");
  CREATE INDEX "listas_precios_created_at_idx" ON "listas_precios" USING btree ("created_at");
  ALTER TABLE "funciones" ADD CONSTRAINT "funciones_lista_precios_id_listas_precios_id_fk" FOREIGN KEY ("lista_precios_id") REFERENCES "public"."listas_precios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_listas_precios_fk" FOREIGN KEY ("listas_precios_id") REFERENCES "public"."listas_precios"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "funciones_lista_precios_idx" ON "funciones" USING btree ("lista_precios_id");
  CREATE INDEX "payload_locked_documents_rels_listas_precios_id_idx" ON "payload_locked_documents_rels" USING btree ("listas_precios_id");
  ALTER TABLE "tipos_entrada" DROP COLUMN "_order";
  ALTER TABLE "tipos_entrada" DROP COLUMN "precio_2d";
  ALTER TABLE "tipos_entrada" DROP COLUMN "precio_3d";
  DROP TYPE "public"."enum_tipos_entrada_dias";`)
}

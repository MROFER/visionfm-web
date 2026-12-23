import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { sql } from '@payloadcms/db-postgres'
import type { PostgresAdapter } from '@payloadcms/db-postgres'

import { fechasDeFunciones } from './estreno'

const idDe = (ref: unknown) =>
  ref && typeof ref === 'object' ? (ref as { id: number }).id : (ref as number | null | undefined)

/**
 * Pone en la película las fechas que salen de sus funciones publicadas: el comienzo de la tanda ("En
 * cartelera desde"), la primera y la última función. Escribe directo en la tabla y en sus versiones, sin
 * crear una versión nueva, para no tocar lo que la película tenga en borrador (el panel lista las
 * versiones).
 */
export async function recalcularFechasDePelicula(req: PayloadRequest, pelicula: number) {
  const { docs } = await req.payload.find({
    collection: 'funciones',
    where: { pelicula: { equals: pelicula }, borrador: { not_equals: true } },
    pagination: false,
    depth: 0,
    select: { fechaHora: true },
    overrideAccess: true,
    req,
  })
  const f = fechasDeFunciones(docs.map((d) => d.fechaHora))
  const desde = f?.inicioTanda ?? null
  const primera = f?.primera ?? null
  const ultima = f?.ultima ?? null
  // Dentro de la transacción de la función, si hay una
  const adaptador = req.payload.db as unknown as PostgresAdapter
  const tid = await req.transactionID
  const db = (tid != null && adaptador.sessions?.[tid]?.db) || adaptador.drizzle
  await db.execute(sql`
    UPDATE peliculas SET fecha_estreno = ${desde}, primera_funcion = ${primera}, ultima_funcion = ${ultima}
    WHERE id = ${pelicula}`)
  await db.execute(sql`
    UPDATE _peliculas_v SET version_fecha_estreno = ${desde}, version_primera_funcion = ${primera},
      version_ultima_funcion = ${ultima}
    WHERE parent_id = ${pelicula}`)
}

export const fechasAlCambiarFuncion: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  const antes = idDe(previousDoc?.pelicula)
  const ahora = idDe(doc.pelicula)
  if (ahora) await recalcularFechasDePelicula(req, ahora)
  if (antes && antes !== ahora) await recalcularFechasDePelicula(req, antes)
  return doc
}

export const fechasAlBorrarFuncion: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const id = idDe(doc.pelicula)
  if (id) await recalcularFechasDePelicula(req, id)
  return doc
}

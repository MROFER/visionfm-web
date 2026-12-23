import { sql } from '@payloadcms/db-postgres'
import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

const idDe = (ref: unknown) =>
  ref && typeof ref === 'object' ? (ref as { id: number }).id : (ref as number | null | undefined)

/**
 * Guarda en la película el día y hora de su última función publicada, para los filtros "En cartelera" y
 * "Sin funciones" de la lista (22/12/2026). Escribe directo en la tabla y en sus versiones, sin crear una
 * versión nueva, para no tocar lo que la película tenga en borrador (el panel lista las versiones).
 */
export async function recalcularUltimaFuncion(req: PayloadRequest, pelicula: number) {
  const { docs } = await req.payload.find({
    collection: 'funciones',
    where: { pelicula: { equals: pelicula }, borrador: { not_equals: true } },
    sort: '-fechaHora',
    limit: 1,
    depth: 0,
    select: { fechaHora: true },
    overrideAccess: true,
    req,
  })
  const ultima = docs[0]?.fechaHora ?? null
  // Dentro de la transacción de la función, si hay una
  const adaptador = req.payload.db as unknown as PostgresAdapter
  const tid = await req.transactionID
  const db = (tid != null && adaptador.sessions?.[tid]?.db) || adaptador.drizzle
  await db.execute(sql`UPDATE peliculas SET ultima_funcion = ${ultima} WHERE id = ${pelicula}`)
  await db.execute(
    sql`UPDATE _peliculas_v SET version_ultima_funcion = ${ultima} WHERE parent_id = ${pelicula}`,
  )
}

export const ultimaFuncionAlCambiar: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  const antes = idDe(previousDoc?.pelicula)
  const ahora = idDe(doc.pelicula)
  if (ahora) await recalcularUltimaFuncion(req, ahora)
  if (antes && antes !== ahora) await recalcularUltimaFuncion(req, antes)
  return doc
}

export const ultimaFuncionAlBorrar: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const id = idDe(doc.pelicula)
  if (id) await recalcularUltimaFuncion(req, id)
  return doc
}

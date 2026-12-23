import type {
  GlobalConfig,
  Payload,
  PayloadRequest,
  RelationshipFieldManyValidation,
} from 'payload'

import { accesoFichaPorArea } from '@/base/permisos'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'

/**
 * Las películas con funciones de hoy a 7 días, por la próxima función: la misma cartelera y en el mismo orden
 * que el Inicio (que además deja afuera las no publicadas).
 */
export async function peliculasEnCartelera(
  payload: Payload,
  req?: PayloadRequest,
  hoy = hoyEnMontevideo(),
) {
  const desde = `${hoy}T00:00:00-03:00`
  const hasta = new Date(new Date(desde).getTime() + 7 * 24 * 3600_000).toISOString()
  const { docs } = await payload.find({
    collection: 'funciones',
    // Los borradores no salen en la cartelera
    where: {
      fechaHora: { greater_than_equal: desde, less_than: hasta },
      borrador: { not_equals: true },
    },
    sort: 'fechaHora',
    limit: 500,
    depth: 0,
    pagination: false,
    select: { pelicula: true },
    req,
  })
  return [
    ...new Set(docs.map((f) => (typeof f.pelicula === 'object' ? f.pelicula.id : f.pelicula))),
  ]
}

const idDe = (v: unknown) =>
  Number(typeof v === 'object' && v ? ('value' in v ? v.value : (v as { id: number }).id) : v)

/** Las películas publicadas entre estas. */
async function publicadas(req: PayloadRequest, ids: number[]) {
  if (!ids.length) return []
  const { docs } = await req.payload.find({
    collection: 'peliculas',
    where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
    depth: 0,
    limit: ids.length,
    pagination: false,
    select: {},
    overrideAccess: true,
    req,
  })
  return docs.map((d) => d.id)
}

// Solo se controlan las que se suman: si una elegida sale de cartelera, la lista se sigue pudiendo guardar
// y el Inicio la saltea (su lugar lo toma la película siguiente por la próxima función).
const enCartelera: RelationshipFieldManyValidation = async (value, { previousValue, req }) => {
  const ids = (value ?? []).map(idDe)
  if (new Set(ids).size !== ids.length) return 'Una película no puede estar dos veces.'
  if (ids.length > MAX_DESTACADAS) return `Se pueden destacar hasta ${MAX_DESTACADAS} películas.`
  const antes = new Set(((previousValue as unknown[] | null) ?? []).map(idDe))
  const nuevas = ids.filter((id) => !antes.has(id))
  if (!nuevas.length) return true
  const enCartel = await peliculasEnCartelera(req.payload, req)
  if (nuevas.some((id) => !enCartel.includes(id)))
    return 'Solo se puede destacar una película que esté en cartelera.'
  if ((await publicadas(req, nuevas)).length !== nuevas.length)
    return 'Solo se puede destacar una película publicada.'
  return true
}

export const MAX_DESTACADAS = 3

/**
 * Las películas que salen primero en el bloque de Cinevisión del Inicio, en orden (23/12/2026): son los tres
 * afiches que se ven en web sin tocar la flecha. Se eligen con las estrellas de la lista de Películas
 * (src/sitio/cinevision/destacadas.ts); sin ninguna, el modo es Automática y van por la próxima función.
 * Es de Cinevisión: la cambia quien publica en el cine.
 */
export const PortadaCinevision: GlobalConfig = {
  slug: 'portada-cinevision',
  label: 'Destacadas de Cinevisión',
  // Se cambia desde la lista de Películas, no desde el menú
  admin: { group: 'Cinevisión', hidden: true },
  access: accesoFichaPorArea('cinevision'),
  fields: [
    {
      name: 'peliculasDestacadas',
      label: 'Películas destacadas en el Inicio',
      type: 'relationship',
      relationTo: 'peliculas',
      hasMany: true,
      maxRows: MAX_DESTACADAS,
      validate: enCartelera,
    },
  ],
}

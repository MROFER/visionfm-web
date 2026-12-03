import type { CollectionBeforeChangeHook, PayloadRequest } from 'payload'
import { ValidationError } from 'payload'

import type { Funcione } from '@/payload-types'
import { finDe, type Ocupada, primeraQueOcupa } from './superposicion'

const idDe = (ref: unknown) =>
  (ref && typeof ref === 'object' ? (ref as { id: number | string }).id : ref) as
    | number
    | string
    | undefined

// Ninguna película dura más que esto: alcanza para buscar las que empezaron antes y siguen en pantalla
const VENTANA = 8 * 60 * 60_000

/** Duración (minutos) y título de cada película, también de las que están en borrador. */
export async function datosDePeliculas(req: PayloadRequest, ids: (number | string)[]) {
  const unicos = [...new Set(ids.map(Number))].filter(Boolean)
  if (!unicos.length) return new Map<number, { titulo: string; duracion: number }>()
  const { docs } = await req.payload.find({
    collection: 'peliculas',
    where: { id: { in: unicos } },
    select: { titulo: true, duracion: true },
    depth: 0,
    draft: true,
    limit: unicos.length,
    pagination: false,
    req,
  })
  return new Map(docs.map((p) => [p.id, { titulo: p.titulo, duracion: p.duracion }]))
}

/** Las funciones (publicadas y en borrador) de un rango, con la duración de su película. */
export async function funcionesEntre(req: PayloadRequest, desde: number, hasta: number) {
  const { docs } = await req.payload.find({
    collection: 'funciones',
    where: {
      and: [
        { fechaHora: { greater_than_equal: new Date(desde).toISOString() } },
        { fechaHora: { less_than: new Date(hasta).toISOString() } },
      ],
    },
    select: { pelicula: true, fechaHora: true, idioma: true, formato: true, borrador: true },
    sort: 'fechaHora',
    depth: 0,
    limit: 0,
    pagination: false,
    req,
  })
  const pelis = await datosDePeliculas(
    req,
    docs.map((f) => idDe(f.pelicula) as number),
  )
  return docs.map((f) => {
    const p = pelis.get(Number(idDe(f.pelicula)))
    return {
      id: f.id,
      pelicula: idDe(f.pelicula) as number,
      titulo: p?.titulo ?? 'Película',
      inicio: new Date(f.fechaHora).getTime(),
      duracion: p?.duracion ?? 0,
      borrador: Boolean(f.borrador),
      idioma: f.idioma,
      formato: f.formato,
    }
  }) satisfies (Ocupada & { idioma: string; formato: string })[]
}

const horaMvd = (ms: number) =>
  new Date(ms).toLocaleTimeString('es-UY', {
    timeZone: 'America/Montevideo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })

/** "Coco de 15:00 a 16:45" */
export const describir = (o: Ocupada) =>
  `${o.titulo} de ${horaMvd(o.inicio)} a ${horaMvd(finDe(o))}`

/**
 * Una función que se cruza con otra publicada queda en borrador: no sale en la cartelera hasta que se
 * corrija la hora o el día. Si es un borrador y se la quiere publicar mientras se cruza, no se deja.
 */
export const controlarSuperposicion: CollectionBeforeChangeHook<Funcione> = async ({
  data,
  originalDoc,
  operation,
  req,
}) => {
  const pelicula = idDe(data.pelicula ?? originalDoc?.pelicula)
  const fechaHora = data.fechaHora ?? originalDoc?.fechaHora
  if (!pelicula || !fechaHora) return data
  const duracion = (await datosDePeliculas(req, [pelicula])).get(Number(pelicula))?.duracion
  if (!duracion) return data
  const inicio = new Date(fechaHora).getTime()
  const cerca = await funcionesEntre(req, inicio - VENTANA, finDe({ inicio, duracion }))
  const choque = primeraQueOcupa({ inicio, duracion }, cerca, originalDoc?.id)
  if (!choque) return data

  const eraBorrador = operation === 'update' && Boolean(originalDoc?.borrador)
  if (eraBorrador && data.borrador === false) {
    throw new ValidationError({
      collection: 'funciones',
      errors: [
        {
          path: 'borrador',
          message: `No se puede publicar: se superpone con ${describir(choque)}. Cambiá la hora o el día.`,
        },
      ],
    })
  }
  return { ...data, borrador: true }
}

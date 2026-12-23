import type { Endpoint, Payload } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'
import { MAX_DESTACADAS, peliculasEnCartelera } from '../globals/PortadaCinevision'
import { ordenDelInicio } from './ordenDelInicio'

const idDe = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : Number(v))

/**
 * Las destacadas guardadas y la cartelera publicada, en el orden del Inicio, para la franja de la lista de
 * Películas.
 */
export async function leerDestacadas(payload: Payload) {
  const [portada, ids] = await Promise.all([
    payload.findGlobal({ slug: 'portada-cinevision', depth: 0, overrideAccess: true }),
    peliculasEnCartelera(payload),
  ])
  const { docs } = ids.length
    ? await payload.find({
        collection: 'peliculas',
        where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
        depth: 0,
        limit: ids.length,
        pagination: false,
        select: { titulo: true },
        overrideAccess: true,
      })
    : { docs: [] }
  const cartelera = ids.flatMap((id) => docs.filter((d) => d.id === id))
  const elegidas = (portada.peliculasDestacadas ?? []).map(idDe)
  // Solo cuentan las elegidas que siguen en cartelera: las demás el Inicio las saltea
  const vigentes = elegidas.filter((id) => cartelera.some((c) => c.id === id))
  const orden = ordenDelInicio(
    cartelera.map((c) => c.id),
    vigentes,
  )
  return {
    cartelera: cartelera.map((c) => ({ id: c.id, titulo: c.titulo })),
    elegidas: vigentes,
    salen: orden.slice(0, MAX_DESTACADAS),
  }
}

/** Guarda las destacadas, en orden: una lista vacía vuelve a Automática. */
export const endpointDestacadas: Endpoint = {
  path: '/destacadas',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return Response.json({ error: 'Iniciá sesión.' }, { status: 401 })
    if (!tienePermiso(req.user as unknown as UsuarioConPermisos, 'cinevision', 'publicar'))
      return Response.json(
        { error: 'Solo quien publica en Cinevisión elige las destacadas.' },
        { status: 403 },
      )
    const cuerpo = (await req.json?.().catch(() => null)) as { ids?: unknown } | null
    if (!Array.isArray(cuerpo?.ids))
      return Response.json({ error: 'Faltan las películas.' }, { status: 400 })
    const ids = cuerpo.ids.map(Number).filter((n) => Number.isInteger(n) && n > 0)
    try {
      await req.payload.updateGlobal({
        slug: 'portada-cinevision',
        data: { peliculasDestacadas: ids },
        overrideAccess: true,
        req,
      })
    } catch (e) {
      const msj = (e as { data?: { errors?: { message?: string }[] } }).data?.errors?.[0]?.message
      return Response.json(
        { error: msj ?? `No se pudieron cambiar las destacadas: ${(e as Error).message}` },
        { status: 400 },
      )
    }
    return Response.json({ ids })
  },
}

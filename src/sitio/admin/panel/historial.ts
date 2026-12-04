import type { Payload, TypedUser } from 'payload'

import { SLUG_HISTORIAL_AVISOS } from '@/sitio/collections/HistorialAvisos'

import type { Aviso } from './avisos'

/**
 * Anota en el historial los avisos que aparecen por primera vez y marca como resueltos los que ya no están
 * pendientes. Solo escribe cuando algo cambió; si falla, la campana sigue igual.
 */
export async function registrarAvisos(payload: Payload, user: TypedUser, avisos: Aviso[], ahora = new Date()) {
  try {
    const abiertos = await payload.find({
      collection: SLUG_HISTORIAL_AVISOS,
      where: { and: [{ usuario: { equals: user.id } }, { resuelto: { exists: false } }] },
      select: { clave: true },
      limit: 500,
      depth: 0,
      pagination: false,
    })
    const yaAnotados = new Set(abiertos.docs.map((d) => d.clave))
    const pendientes = new Set(avisos.map((a) => a.clave))

    const nuevos = avisos.filter((a) => !yaAnotados.has(a.clave))
    const resueltos = abiertos.docs.filter((d) => !pendientes.has(d.clave))
    if (nuevos.length === 0 && resueltos.length === 0) return

    await Promise.all([
      ...nuevos.map((a) =>
        payload.create({
          collection: SLUG_HISTORIAL_AVISOS,
          data: {
            usuario: user.id,
            clave: a.clave,
            area: a.area,
            antes: a.antes,
            destacado: a.destacado,
            despues: a.despues,
            etiqueta: a.etiqueta,
            href: a.href,
            fecha: a.fecha,
          },
        }),
      ),
      ...resueltos.map((d) =>
        payload.update({
          collection: SLUG_HISTORIAL_AVISOS,
          id: d.id,
          data: { resuelto: ahora.toISOString() },
        }),
      ),
    ])
  } catch (err) {
    payload.logger.warn({ err }, 'No se pudo actualizar el historial de avisos')
  }
}

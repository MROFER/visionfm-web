import type { Endpoint } from 'payload'

/** Contexto que avisa al registro de actividad que este guardado no se anota. */
export const SIN_REGISTRO = 'sinRegistro'

/**
 * POST /cms-api/usuarios/avisos-vistos — "Marcar todo como leído" de la campana del panel.
 * Cada uno marca solo los suyos. No se anota en el registro de actividad: no cambia nada del sitio.
 */
export const marcarAvisosVistos: Endpoint = {
  path: '/avisos-vistos',
  method: 'post',
  handler: async (req) => {
    if (!req.user || req.user.collection !== 'usuarios') {
      return Response.json({ error: 'Sin sesión.' }, { status: 401 })
    }
    const ahora = new Date().toISOString()
    await req.payload.update({
      collection: 'usuarios',
      id: req.user.id,
      data: { avisosVistos: ahora },
      depth: 0,
      overrideAccess: true,
      context: { [SIN_REGISTRO]: true },
      req,
    })
    return Response.json({ ok: true, avisosVistos: ahora })
  },
}

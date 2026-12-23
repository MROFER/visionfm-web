import type { Endpoint, PayloadRequest } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'

/**
 * La destacada de Entrevistas (21/12/2026). Hay dos modos y no hace falta guardarlos aparte:
 * - Automática: ninguna tiene la estrella y el sitio muestra la última que salió al aire.
 * - Elegida a mano: una sola tiene la estrella y el sitio muestra esa.
 * Se elige con la estrella de la lista; solo quien puede publicar en Radio, y solo entre las publicadas.
 */
async function destacadasAhora(req: PayloadRequest) {
  const { docs } = await req.payload.find({
    collection: 'entrevistas',
    where: { destacada: { equals: true } },
    depth: 0,
    limit: 50,
    pagination: false,
    overrideAccess: true,
    select: { destacada: true },
    req,
  })
  return docs.map((d) => d.id)
}

async function marcar(req: PayloadRequest, id: number | string, destacada: boolean) {
  await req.payload.update({
    collection: 'entrevistas',
    id,
    data: { destacada },
    overrideAccess: true,
    req,
  })
}

const destacar: Endpoint = {
  path: '/destacada',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return Response.json({ error: 'Iniciá sesión.' }, { status: 401 })
    if (!tienePermiso(req.user as unknown as UsuarioConPermisos, 'radio', 'publicar'))
      return Response.json(
        { error: 'Solo quien publica en Radio elige la destacada.' },
        { status: 403 },
      )

    const cuerpo = (await req.json?.().catch(() => null)) as { id?: unknown } | null
    const id = typeof cuerpo?.id === 'number' || typeof cuerpo?.id === 'string' ? cuerpo.id : null

    if (id !== null) {
      const elegida = await req.payload
        .findByID({ collection: 'entrevistas', id, depth: 0, overrideAccess: true, req })
        .catch(() => null)
      if (!elegida) return Response.json({ error: 'No existe esa entrevista.' }, { status: 404 })
      if (elegida._status !== 'published')
        return Response.json(
          { error: 'Solo se destaca una entrevista publicada.' },
          { status: 400 },
        )
    }

    // Primero se marca la nueva: si le falta algo (un programa, por ejemplo), no se toca nada más
    const antes = await destacadasAhora(req)
    try {
      if (id !== null) await marcar(req, id, true)
      for (const otra of antes) if (String(otra) !== String(id)) await marcar(req, otra, false)
    } catch (e) {
      return Response.json(
        { error: `No se pudo cambiar la destacada: ${(e as Error).message}` },
        { status: 400 },
      )
    }

    return Response.json({ modo: id === null ? 'automatica' : 'a-mano', id })
  },
}

export const endpointsDestacada: Endpoint[] = [destacar]

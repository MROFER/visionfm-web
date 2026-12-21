import type { Endpoint } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos'

/** La próxima publicación programada de una nota, de las tareas pendientes de Payload. */
export async function proximaPublicacion(
  buscar: () => Promise<{ docs: { input?: unknown; waitUntil?: string | null }[] }>,
  id: string,
): Promise<string | null> {
  const { docs } = await buscar()
  const fechas = docs
    .filter((t) => {
      const input = t.input as { type?: string; doc?: { relationTo?: string; value?: unknown } } | null
      return (
        input?.doc?.relationTo === 'noticias' &&
        String(input.doc.value) === id &&
        (input.type ?? 'publish') === 'publish' &&
        t.waitUntil
      )
    })
    .map((t) => t.waitUntil as string)
    .sort()
  return fechas[0] ?? null
}

/** GET /cms-api/noticias/{id}/programada: `{ fecha }` si la nota tiene una publicación programada. */
export const notaProgramada: Endpoint = {
  path: '/:id/programada',
  method: 'get',
  handler: async (req) => {
    if (!tienePermiso(req.user as unknown as UsuarioConPermisos, 'noticias', 'ver')) {
      return Response.json({ error: 'Sin permiso.' }, { status: 403 })
    }
    const id = String(req.routeParams?.id ?? '')
    const fecha = await proximaPublicacion(
      () =>
        req.payload.find({
          collection: 'payload-jobs',
          where: {
            and: [
              { taskSlug: { equals: 'schedulePublish' } },
              { completedAt: { exists: false } },
              { hasError: { not_equals: true } },
            ],
          },
          select: { input: true, waitUntil: true },
          limit: 200,
          depth: 0,
          overrideAccess: true,
        }) as Promise<{ docs: { input?: unknown; waitUntil?: string | null }[] }>,
      id,
    )
    return Response.json({ fecha }, { headers: { 'Cache-Control': 'no-store' } })
  },
}

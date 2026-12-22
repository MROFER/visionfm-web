import type { Endpoint, FieldHook } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'

/**
 * La nota grande del Inicio se elige con la estrella de la lista de Noticias (22/12/2026). Se sigue
 * guardando en Portada (src/sitio/globals/Portada.ts): sin nota elegida, el modo es Automática.
 */
export const endpointPortada: Endpoint = {
  path: '/destacada',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return Response.json({ error: 'Iniciá sesión.' }, { status: 401 })
    if (!tienePermiso(req.user as unknown as UsuarioConPermisos, 'noticias', 'publicar'))
      return Response.json(
        { error: 'Solo quien publica noticias elige la destacada.' },
        { status: 403 },
      )

    const cuerpo = (await req.json?.().catch(() => null)) as { id?: unknown } | null
    const id =
      typeof cuerpo?.id === 'number' || typeof cuerpo?.id === 'string' ? Number(cuerpo.id) : null
    try {
      await req.payload.updateGlobal({
        slug: 'portada',
        data: { modoNota: id ? 'elegir' : 'automatica', notaDestacada: id },
        req,
      })
    } catch (e) {
      return Response.json(
        { error: `No se pudo cambiar la destacada: ${(e as Error).message}` },
        { status: 400 },
      )
    }
    return Response.json({ modo: id ? 'a-mano' : 'automatica', id })
  },
}

/**
 * Si la nota es la que eligieron para la portada: una sola lectura de Portada por pedido. Se lee sin el
 * pedido de la lista, que trae su propia selección de campos.
 */
export const esLaDePortada: FieldHook = async ({ data, originalDoc, req }) => {
  const id = ((data ?? originalDoc) as { id?: number } | undefined)?.id
  if (id == null) return false
  req.context.notaDePortada ??= req.payload
    .findGlobal({ slug: 'portada', depth: 0, overrideAccess: true })
    .then(
      (p) => (typeof p.notaDestacada === 'object' ? p.notaDestacada?.id : p.notaDestacada) ?? null,
    )
    .catch(() => null)
  const elegida = await (req.context.notaDePortada as Promise<unknown>)
  return String(elegida) === String(id)
}

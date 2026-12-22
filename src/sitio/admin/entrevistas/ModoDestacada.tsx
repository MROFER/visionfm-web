import type { Payload, TypedUser, Where } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'
import { ModoDestacadaCliente } from './ModoDestacadaCliente'

/**
 * Entre el buscador y la lista de Entrevistas, cuál sale destacada en el sitio (21/12/2026): Automática (la
 * última que salió al aire) o Elegida a mano (la de la estrella). Se lee acá, en el servidor, para que la
 * franja y las estrellas cambien juntas cuando se toca una.
 */
export async function ModoDestacada({
  payload,
  user,
}: {
  payload: Payload
  user?: TypedUser | null
}) {
  const [elegida, ultima] = await Promise.all(
    ([{ destacada: { equals: true } }, { _status: { equals: 'published' } }] as Where[]).map(
      (where) =>
        payload
          .find({
            collection: 'entrevistas',
            where,
            sort: '-fecha',
            limit: 1,
            depth: 0,
            overrideAccess: true,
            select: { titulo: true, entrevistado: true, tema: true },
          })
          .then(({ docs }) => docs[0] ?? null),
    ),
  )
  const nombre = (d: typeof elegida) =>
    d ? d.titulo || [d.entrevistado, d.tema].filter(Boolean).join(': ') : null
  return (
    <ModoDestacadaCliente
      elegida={elegida ? { id: elegida.id, titulo: nombre(elegida) ?? '' } : null}
      ultima={nombre(ultima)}
      puede={tienePermiso(user as unknown as UsuarioConPermisos, 'radio', 'publicar')}
    />
  )
}

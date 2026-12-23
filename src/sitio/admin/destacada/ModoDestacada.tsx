import type { Payload, TypedUser, Where } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'
import { ModoDestacadaCliente } from './ModoDestacadaCliente'

type Props = { payload: Payload; user?: TypedUser | null }

/**
 * Entre el buscador y la lista, cuál sale destacada en el sitio (21/12/2026): Automática o Elegida a mano
 * (la de la estrella). Se lee acá, en el servidor, para que la franja y las estrellas cambien juntas.
 */
export async function ModoDestacada({ payload, user }: Props) {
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
      coleccion="entrevistas"
      fijas={['destacada', 'titulo', 'programa', 'fecha', 'estado']}
      // El estado de Payload ya está con color, y quién y qué ya están en el título
      fuera={['_status', 'entrevistado', 'tema']}
      etiqueta="Destacada en Entrevistas"
      elegida={elegida ? { id: elegida.id, titulo: nombre(elegida) ?? '' } : null}
      ultima={ultima ? { id: ultima.id, titulo: nombre(ultima) ?? '' } : null}
      automatica="la última que salió al aire"
      puede={tienePermiso(user as unknown as UsuarioConPermisos, 'radio', 'publicar')}
    />
  )
}

/** Lo mismo en Noticias: la nota grande del Inicio, que se guarda en Portada (src/sitio/globals/Portada.ts). */
export async function ModoPortada({ payload, user }: Props) {
  const portada = await payload.findGlobal({ slug: 'portada', depth: 0, overrideAccess: true })
  const id =
    typeof portada.notaDestacada === 'object' ? portada.notaDestacada?.id : portada.notaDestacada
  const buscar = (where: Where) =>
    payload
      .find({
        collection: 'noticias',
        where,
        sort: '-fechaPublicacion',
        limit: 1,
        depth: 0,
        overrideAccess: true,
        select: { titulo: true },
      })
      .then(({ docs }) => docs[0] ?? null)
  const [elegida, ultima] = await Promise.all([
    id ? buscar({ id: { equals: id } }) : null,
    buscar({ _status: { equals: 'published' } }),
  ])
  return (
    <ModoDestacadaCliente
      coleccion="noticias"
      fijas={['enPortada', 'titulo', 'seccion', 'autor', 'fechaPublicacion', 'estadoEditorial']}
      etiqueta="Destacada en la portada"
      elegida={elegida ? { id: elegida.id, titulo: elegida.titulo } : null}
      ultima={ultima ? { id: ultima.id, titulo: ultima.titulo } : null}
      automatica="la última publicada"
      puede={tienePermiso(user as unknown as UsuarioConPermisos, 'noticias', 'publicar')}
    />
  )
}

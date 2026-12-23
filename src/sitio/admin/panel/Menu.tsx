import { getTranslation } from '@payloadcms/translations'
import type { I18nClient } from '@payloadcms/translations'
import type { Payload, SanitizedPermissions, TypedUser, VisibleEntities } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'

import { avisosDeLaPagina } from './Acciones'
import { TIPOS_MENSAJE } from './avisos'
import { armarAreas, type Capacidad, conPendientes, type Entidad } from './areas'
import type { MensajeCorto } from './MenuCliente'
import { MenuCliente } from './MenuCliente'

type Props = {
  payload: Payload
  permissions: SanitizedPermissions
  i18n: I18nClient
  visibleEntities: VisibleEntities
  user?: TypedUser | null
}

const grupoDe = (admin: unknown, i18n: I18nClient) => {
  const grupo = (admin as { group?: unknown } | undefined)?.group
  return grupo ? getTranslation(grupo as string, i18n) : undefined
}

/**
 * Menú del panel (boceto del panel nuevo): reemplaza la barra lateral de Payload por la tira de íconos por
 * área. Muestra solo lo que el usuario puede leer, igual que el menú de Payload.
 */
export async function Menu({ payload, permissions, i18n, visibleEntities, user }: Props) {
  const { collections, globals, routes } = payload.config
  const entidades: Entidad[] = [
    ...collections
      .filter(
        (c) =>
          visibleEntities.collections.includes(c.slug) && permissions?.collections?.[c.slug]?.read,
      )
      .map((c) => ({
        tipo: 'coleccion' as const,
        slug: c.slug,
        nombre: getTranslation(c.labels.plural, i18n),
        grupo: grupoDe(c.admin, i18n),
        puedeCrear: Boolean(permissions?.collections?.[c.slug]?.create),
      })),
    ...globals
      .filter(
        (g) => visibleEntities.globals.includes(g.slug) && permissions?.globals?.[g.slug]?.read,
      )
      .map((g) => ({
        tipo: 'ficha' as const,
        slug: g.slug,
        nombre: getTranslation(g.label, i18n),
        grupo: grupoDe(g.admin, i18n),
      })),
  ]
  const conSesion = user && user.collection === 'usuarios' ? user : null
  // Las pantallas del panel que no son de una colección: la Boletería, para quien vende en el mostrador
  const capacidades: Capacidad[] =
    conSesion && tienePermiso(conSesion as unknown as UsuarioConPermisos, 'entradas', 'crear')
      ? ['vender']
      : []
  // Los números rojos sobre cada área: lo que espera por el usuario ahí
  const { conteos } = conSesion
    ? await avisosDeLaPagina(payload, conSesion, routes.admin)
    : { conteos: {} }

  // La ventana de Mensajes muestra los dos últimos, como en el boceto
  const mensajes: MensajeCorto[] =
    conSesion && permissions?.collections?.mensajes?.read
      ? await payload
          .find({
            collection: 'mensajes',
            user: conSesion,
            overrideAccess: false,
            depth: 0,
            limit: 2,
            sort: '-createdAt',
            select: { nombre: true, tipo: true, mensaje: true, estado: true, createdAt: true },
          })
          .then(({ docs }) =>
            docs.map((m) => ({
              de: m.nombre,
              texto: (m.mensaje ?? '').split('\n')[0].slice(0, 80),
              tipo: TIPOS_MENSAJE[m.tipo] ?? '',
              fecha: m.createdAt,
              nuevo: m.estado === 'nuevo',
              href: `${routes.admin}/collections/mensajes/${m.id}`,
            })),
          )
          .catch(() => [])
      : []

  return (
    <MenuCliente
      areas={conPendientes(armarAreas(entidades, routes.admin, capacidades), conteos, routes.admin)}
      admin={routes.admin}
      conteos={conteos}
      mensajes={mensajes}
    />
  )
}

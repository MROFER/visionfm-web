import { getTranslation } from '@payloadcms/translations'
import type { I18nClient } from '@payloadcms/translations'
import type { Payload, SanitizedPermissions, VisibleEntities } from 'payload'

import { armarAreas, type Entidad } from './areas'
import { MenuCliente } from './MenuCliente'

type Props = {
  payload: Payload
  permissions: SanitizedPermissions
  i18n: I18nClient
  visibleEntities: VisibleEntities
}

const grupoDe = (admin: unknown, i18n: I18nClient) => {
  const grupo = (admin as { group?: unknown } | undefined)?.group
  return grupo ? getTranslation(grupo as string, i18n) : undefined
}

/**
 * Menú del panel (boceto del panel nuevo): reemplaza la barra lateral de Payload por la tira de íconos por
 * área. Muestra solo lo que el usuario puede leer, igual que el menú de Payload.
 */
export function Menu({ payload, permissions, i18n, visibleEntities }: Props) {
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
  return <MenuCliente areas={armarAreas(entidades, routes.admin)} admin={routes.admin} />
}

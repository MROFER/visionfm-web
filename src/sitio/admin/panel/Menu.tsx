import { getTranslation } from '@payloadcms/translations'
import type { I18nClient } from '@payloadcms/translations'
import type { Payload, SanitizedPermissions, TypedUser, VisibleEntities } from 'payload'

import { avisosDeLaPagina } from './Acciones'
import { armarAreas, type Entidad } from './areas'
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
  // Los números rojos sobre cada área: lo que espera por el usuario ahí
  const { conteos } =
    user && user.collection === 'usuarios'
      ? await avisosDeLaPagina(payload, user, routes.admin)
      : { conteos: {} }
  return (
    <MenuCliente
      areas={armarAreas(entidades, routes.admin)}
      admin={routes.admin}
      conteos={conteos}
    />
  )
}

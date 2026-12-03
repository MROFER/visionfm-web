import type { AdminViewServerProps } from 'payload'

import { datosDelInicio } from './datos'
import { InicioCliente } from './InicioCliente'

/**
 * El inicio del panel (boceto del panel nuevo, "Panel de control"): los pendientes de hoy, lo que pasa
 * hoy en el sitio, el avance de las notas para revisar y los clics en anuncios de hoy contra ayer.
 * Reemplaza las tarjetas de colecciones de Payload: a cada lista se llega desde el menú.
 */
export async function Inicio({ initPageResult }: AdminViewServerProps) {
  const { req, permissions } = initPageResult
  const { payload, user } = req
  if (!user || user.collection !== 'usuarios') return null
  const admin = payload.config.routes.admin
  const puede = (slug: string) =>
    Boolean((permissions?.collections as Record<string, { read?: unknown }> | undefined)?.[slug]?.read)

  const datos = await datosDelInicio(payload, user, admin, puede)
  return <InicioCliente datos={datos} />
}

import type { Payload, TypedUser } from 'payload'
import { cache } from 'react'

import { NOMBRES_ROL, type Rol } from '@/base/permisos'

import { AccionesCliente } from './AccionesCliente'
import { buscarAvisos } from './avisos'
import { registrarAvisos } from './historial'

/** Una sola búsqueda por página: la usan la campana y los números del menú. */
export const avisosDeLaPagina = cache(buscarAvisos)

type Props = { payload: Payload; user?: TypedUser | null }

const inicialesDe = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || '?'

/**
 * Arriba a la derecha del panel (boceto del panel nuevo): la campana con los avisos y el perfil con su menú.
 * Reemplaza el círculo de cuenta de Payload.
 */
export async function Acciones({ payload, user }: Props) {
  if (!user || user.collection !== 'usuarios') return null
  const { routes } = payload.config
  const { avisos } = await avisosDeLaPagina(payload, user, routes.admin)
  await registrarAvisos(payload, user, avisos)
  const nombre = user.nombre || user.email
  const rol = user.esOwner ? 'Owner' : (NOMBRES_ROL[user.rol as Rol] ?? '')

  return (
    <AccionesCliente
      avisos={avisos}
      vistosHasta={user.avisosVistos ?? null}
      usuario={{ nombre: nombre.split(/\s+/)[0], iniciales: inicialesDe(nombre), rol }}
      admin={routes.admin}
      api={routes.api}
    />
  )
}

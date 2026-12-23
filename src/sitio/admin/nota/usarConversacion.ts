'use client'

import { useConfig, useDocumentInfo } from '@payloadcms/ui'
import { useCallback, useEffect, useState } from 'react'

import type { TipoMensaje } from '@/sitio/conversacion/conversacion'

export type Persona = { id: number; nombre: string; rol: string | null }

export type MensajeDeLaNota = {
  id: number
  tipo: TipoMensaje
  texto: string | null
  fecha: string
  autor: Persona | null
  propio: boolean
  nuevo: boolean
}

export type DatosConversacion = {
  autor: Persona | null
  mensajes: MensajeDeLaNota[]
  nuevos: number
}

// Cuando una caja cambia la conversación (un mensaje, la marcó leída), las demás se enteran
const oyentes = new Set<() => void>()
export const avisarQueCambio = () => oyentes.forEach((oyente) => oyente())

/**
 * La conversación de la nota abierta (src/sitio/conversacion/servidor.ts). Se vuelve a pedir al guardar la
 * nota, porque un cambio de estado suma una línea. `null` mientras carga o si quien mira no la puede ver.
 */
export function useConversacion() {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const { id, lastUpdateTime } = useDocumentInfo()
  const [datos, setDatos] = useState<DatosConversacion | null>(null)
  const [vuelta, setVuelta] = useState(0)
  const base =
    id === undefined ? null : `${serverURL ?? ''}${routes.api}/noticias/${id}/conversacion`

  useEffect(() => {
    const oyente = () => setVuelta((v) => v + 1)
    oyentes.add(oyente)
    return () => {
      oyentes.delete(oyente)
    }
  }, [])

  useEffect(() => {
    if (!base) return
    let vigente = true
    fetch(base, { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((r: DatosConversacion | null) => {
        if (vigente) setDatos(r)
      })
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [base, lastUpdateTime, vuelta])

  const recargar = useCallback(() => setVuelta((v) => v + 1), [])
  return { datos, base, recargar }
}

export { cuando } from './fechas'

'use client'

import { useConfig, useField, useFormFields } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { useEffect } from 'react'

import { minutos } from './minutos'

const idDe = (v: unknown) =>
  v && typeof v === 'object' ? (v as { id?: number | string }).id : (v as number | string | null)

/**
 * Debajo del audio, cuánto dura, como texto (21/12/2026). Nadie la escribe: si falta, se lee del audio en el
 * navegador y queda guardada con la entrevista.
 */
export function Duracion() {
  const { value: duracion, setValue } = useField<number | null>({ path: 'duracion' })
  const audio = idDe(useFormFields(([c]) => c.audio?.value))
  const {
    config: { routes, serverURL },
  } = useConfig()

  useEffect(() => {
    if (!audio || duracion) return
    let vigente = true
    const reproductor = new Audio()
    reproductor.preload = 'metadata'
    reproductor.onloadedmetadata = () => {
      if (vigente && Number.isFinite(reproductor.duration))
        setValue(Math.round(reproductor.duration), true)
    }
    fetch(`${serverURL ?? ''}${routes.api}/archivos/${audio}?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((a: { url?: string } | null) => {
        if (vigente && a?.url) reproductor.src = a.url
      })
      .catch(() => {})
    return () => {
      vigente = false
      reproductor.removeAttribute('src')
    }
  }, [audio, duracion, routes.api, serverURL, setValue])

  if (!audio) return null
  return (
    <p className="mp-dato-auto">
      Duración <b>{minutos(duracion) || 'calculando…'}</b>
    </p>
  )
}

export function CeldaDuracion({ cellData }: DefaultCellComponentProps) {
  return <span>{minutos(cellData as number | null)}</span>
}

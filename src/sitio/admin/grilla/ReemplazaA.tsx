'use client'

import { useConfig, useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { fechaMontevideo, reemplazaA, type ProgramaEnGrilla } from '@/sitio/lib/grilla'

/**
 * Debajo del día y el horario de un cambio de programación, qué programas de la grilla tapa ese día, para
 * verlo antes de guardar (21/12/2026). El resto del día sigue igual.
 */
export function ReemplazaA() {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const fecha = useFormFields(([c]) => c.fecha?.value as string | null | undefined)
  const inicio = useFormFields(([c]) => c.inicio?.value as string | undefined)
  const fin = useFormFields(([c]) => c.fin?.value as string | undefined)
  const [programas, setProgramas] = useState<ProgramaEnGrilla[] | null>(null)

  useEffect(() => {
    let vigente = true
    fetch(
      `${serverURL ?? ''}${routes.api}/programas?limit=200&depth=0&where[activo][equals]=true&select[nombre]=true&select[horarios]=true`,
      { credentials: 'include' },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((r: { docs?: ProgramaEnGrilla[] } | null) => {
        if (vigente) setProgramas(r?.docs ?? [])
      })
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [routes.api, serverURL])

  if (!fecha || !inicio || !fin || !programas) return null
  const tapa = reemplazaA(programas, fechaMontevideo(new Date(fecha)), inicio, fin)

  return (
    <div className="field-type mp-reemplaza">
      {tapa.length ? (
        <>
          <b>Reemplaza a:</b>{' '}
          {tapa.map((t, i) => (
            <span key={i}>
              {i > 0 && ', '}
              {t.nombre} ({t.inicio} a {t.fin})
            </span>
          ))}
          . El resto del día sigue igual.
        </>
      ) : (
        'A esa hora no hay ningún programa en la grilla: no reemplaza nada.'
      )}
    </div>
  )
}

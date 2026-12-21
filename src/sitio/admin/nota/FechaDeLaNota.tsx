'use client'

import { DateTimeField, useField } from '@payloadcms/ui'
import type { DateFieldClientProps } from 'payload'
import { useState } from 'react'

/**
 * La fecha que muestra la nota. Lo normal es la del momento en que se publica, que el servidor pone sola;
 * solo si hace falta otra se abre el calendario.
 */
export function FechaDeLaNota(props: DateFieldClientProps) {
  const { path, field } = props
  const { value, setValue } = useField<string | null>({ path: path ?? field.name })
  const [elegir, setElegir] = useState(Boolean(value))
  const nombre = `${path ?? field.name}-modo`
  return (
    <div className="field-type mp-fecha">
      <span className="field-label">Fecha de la nota</span>
      <div className="mp-fecha__opciones" role="radiogroup">
        <label className={`mp-fecha__opcion${!elegir ? ' mp-fecha__opcion--si' : ''}`}>
          <input
            type="radio"
            name={nombre}
            checked={!elegir}
            onChange={() => {
              setElegir(false)
              setValue(null)
            }}
          />
          Cuando se publique
        </label>
        <label className={`mp-fecha__opcion${elegir ? ' mp-fecha__opcion--si' : ''}`}>
          <input type="radio" name={nombre} checked={elegir} onChange={() => setElegir(true)} />
          Elegir día y hora
        </label>
      </div>
      {elegir && <DateTimeField {...props} />}
    </div>
  )
}

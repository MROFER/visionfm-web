'use client'

import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import type { SelectFieldClientProps } from 'payload'

/**
 * El estado de la nota como pestañas en fila, en vez de una lista desplegable. Publicada no se elige acá:
 * se llega con el botón Publicar. El servidor sigue validando cada cambio (src/sitio/hooks/flujo-noticias).
 */
export function EstadoEnPestanas({ field, path, readOnly }: SelectFieldClientProps) {
  const { value, setValue, showError, disabled } = useField<string>({ path: path ?? field.name })
  const opciones = (field.options ?? []).map((o) =>
    typeof o === 'string' ? { label: o, value: o } : { label: String(o.label), value: o.value },
  )
  const bloqueado = readOnly || disabled
  return (
    <div className={`field-type mp-estado${showError ? ' error' : ''}`}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <FieldError path={path} showError={showError} />
      <div className="mp-estado__pestanas" role="radiogroup" aria-label="Estado">
        {opciones.map((o) => {
          const actual = o.value === value
          const soloConBoton = o.value === 'publicada' && !actual
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={actual}
              className={`mp-estado__pestana${actual ? ' mp-estado__pestana--actual' : ''}`}
              disabled={bloqueado || soloConBoton}
              title={soloConBoton ? 'Se publica con el botón Publicar' : undefined}
              onClick={() => setValue(o.value)}
            >
              {o.label}
            </button>
          )
        })}
      </div>
      <FieldDescription path={path} description="Publicada se pone sola al tocar Publicar." />
    </div>
  )
}

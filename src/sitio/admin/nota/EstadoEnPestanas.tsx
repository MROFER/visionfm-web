'use client'

import { FieldError, useField } from '@payloadcms/ui'
import type { SelectFieldClientProps } from 'payload'

type Paso = { valor: string; nombre: string }

// El camino de una nota, de izquierda a derecha. Devuelta ocupa el lugar de En revisión
const PASOS: Paso[] = [
  { valor: 'borrador', nombre: 'Borrador' },
  { valor: 'en-revision', nombre: 'Revisión' },
  { valor: 'aprobada', nombre: 'Aprobada' },
  { valor: 'publicada', nombre: 'Publicada' },
]

/**
 * El estado de la nota como los pasos de su camino en la redacción: los ya hechos en verde, el actual en
 * oscuro. Publicada no se toca: se llega con el botón Publicar. El servidor valida cada cambio según el
 * permiso de quien guarda (src/sitio/hooks/flujo-noticias.ts).
 */
export function EstadoEnPestanas({ path, field, readOnly }: SelectFieldClientProps) {
  const { value, initialValue, setValue, showError, disabled } = useField<string>({
    path: path ?? field.name,
  })
  const devuelta = value === 'devuelta'
  const actual = devuelta ? 1 : Math.max(0, PASOS.findIndex((p) => p.valor === value))
  const bloqueado = readOnly || disabled
  const puedeDevolver = (value === 'en-revision' || value === 'aprobada') && !bloqueado
  const cambio = value !== initialValue
  return (
    <div className={`field-type mp-estado${showError ? ' error' : ''}`}>
      <FieldError path={path} showError={showError} />
      <div className="mp-estado__pasos" role="radiogroup" aria-label="Estado de la nota">
        {PASOS.map((paso, i) => {
          const esActual = i === actual
          const nombre = esActual && devuelta ? 'Devuelta' : paso.nombre
          const clase = esActual
            ? devuelta
              ? 'mp-estado__paso--devuelta'
              : 'mp-estado__paso--actual'
            : i < actual
              ? 'mp-estado__paso--hecho'
              : ''
          return (
            <button
              key={paso.valor}
              type="button"
              role="radio"
              aria-checked={esActual}
              className={`mp-estado__paso ${clase}`}
              disabled={bloqueado || paso.valor === 'publicada' || (esActual && !devuelta)}
              title={paso.valor === 'publicada' ? 'Se publica con el botón Publicar' : undefined}
              onClick={() => setValue(paso.valor)}
            >
              {nombre}
            </button>
          )
        })}
      </div>
      {puedeDevolver && (
        <button type="button" className="mp-estado__devolver" onClick={() => setValue('devuelta')}>
          Devolver al autor
        </button>
      )}
      {cambio && <p className="field-description">El cambio se aplica al guardar.</p>}
    </div>
  )
}

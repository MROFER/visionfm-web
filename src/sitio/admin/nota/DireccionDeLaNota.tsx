'use client'

import { TextField, useField, useFormFields } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import { useState } from 'react'

import { slugify } from '@/base/lib/slug'

import { dominioDelSitio, useSlugDeLaSeccion } from './usarSeccion'

/**
 * La dirección web de la nota como texto ya armado, con un botón para editarla. Se arma con el título;
 * si otra nota de la misma sección ya la usa, al guardar se le suma un número al final.
 */
export function DireccionDeLaNota(props: TextFieldClientProps) {
  const { path } = props
  const { value } = useField<string>({ path })
  const titulo = useFormFields(([campos]) => campos.titulo?.value as string | undefined)
  const seccion = useSlugDeLaSeccion()
  const [editando, setEditando] = useState(false)
  const slug = value || slugify(titulo ?? '')

  if (editando) {
    return (
      <div className="mp-direccion mp-direccion--editando">
        <TextField
          {...props}
          field={{
            ...props.field,
            label: 'Dirección web',
            admin: {
              ...props.field.admin,
              description: 'Solo letras, números y guiones. Cambiarla cambia el link de la nota.',
            },
          }}
        />
        <button type="button" className="mp-boton-chico" onClick={() => setEditando(false)}>
          Listo
        </button>
      </div>
    )
  }

  return (
    <div className="field-type mp-direccion">
      <span className="field-label">Dirección web</span>
      <div className="mp-direccion__linea">
        <span className="mp-direccion__url">
          {dominioDelSitio()}/noticias/{seccion || 'sección'}/
          <b>{slug || 'se-arma-con-el-titulo'}</b>
        </span>
        <button type="button" className="mp-boton-chico" onClick={() => setEditando(true)}>
          Editar
        </button>
      </div>
      <p className="field-description">
        Se arma con el título. Si ya hay otra nota igual en la sección, le agrega un número al final.
        Cambiarla cambia el link de la nota.
      </p>
    </div>
  )
}

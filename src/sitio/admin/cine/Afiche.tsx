'use client'

import {
  TextField,
  UploadField,
  useField,
  useFormFields,
  useFormInitializing,
} from '@payloadcms/ui'
import type { TextFieldClientComponent, UploadFieldClientComponent } from 'payload'
import { createContext, useContext, useEffect } from 'react'

/**
 * El afiche de una película pide solo la imagen (22/12/2026): el texto alternativo se pone solo, "Afiche
 * de [título]", y el crédito no se pide, porque en las películas no se muestra. La ventana para subir o
 * editar la imagen se abre desde este campo, así que lee de acá que es un afiche.
 */
const ContextoAfiche = createContext<{ alt: string } | null>(null)

export const CampoAfiche: UploadFieldClientComponent = (props) => {
  const titulo = useFormFields(([c]) => c.titulo?.value as string | undefined)
  const alt = `Afiche de ${titulo?.trim() || 'la película'}`
  return (
    <ContextoAfiche.Provider value={{ alt }}>
      <UploadField {...props} />
    </ContextoAfiche.Provider>
  )
}

/** El texto alternativo de una imagen; en un afiche se completa solo y no se muestra. */
export const AltDeImagen: TextFieldClientComponent = (props) => {
  const afiche = useContext(ContextoAfiche)
  const { value, setValue } = useField<string>({ path: props.path ?? props.field.name })
  const iniciando = useFormInitializing()
  // Al elegir el archivo el formulario se rearma: se vuelve a poner cada vez que queda vacío
  const archivo = useFormFields(([c]) => c.filename?.value ?? c.file?.value)
  useEffect(() => {
    if (afiche && !iniciando && !value) setValue(afiche.alt, true)
  }, [afiche, iniciando, value, archivo, setValue])
  if (afiche) return null
  return <TextField {...props} />
}

/** El crédito de una imagen; en un afiche no se pide. */
export const CreditoDeImagen: TextFieldClientComponent = (props) => {
  if (useContext(ContextoAfiche)) return null
  return <TextField {...props} />
}

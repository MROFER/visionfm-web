'use client'

import {
  FieldError,
  TextField,
  toast,
  useConfig,
  useField,
  useFormFields,
  useFormInitializing,
} from '@payloadcms/ui'
import type { TextFieldClientComponent, UploadFieldClientComponent } from 'payload'
import { createContext, type CSSProperties, useContext, useEffect, useRef, useState } from 'react'

/**
 * El afiche de una película pide solo la imagen (22/12/2026): se elige o se arrastra el archivo y se sube
 * ahí mismo, sin otra ventana. El texto alternativo se pone solo, "Afiche de [título]" (y sigue al título,
 * ver Peliculas.ts), y el crédito no se pide, porque en las películas no se muestra.
 */
const ContextoAfiche = createContext<{ alt: string } | null>(null)

type Medio = { id: number; filename?: string; url?: string; sizes?: { w320?: { url?: string } } }

export const CampoAfiche: UploadFieldClientComponent = ({ field, path }) => {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const api = `${serverURL ?? ''}${routes.api}/medios`
  const titulo = useFormFields(([c]) => c.titulo?.value as string | undefined)
  const { value, setValue, showError, errorMessage, disabled } = useField<number | null>({
    path: path ?? field.name,
  })
  const [medio, setMedio] = useState<Medio | null>(null)
  const [subiendo, setSubiendo] = useState(false)
  const [encima, setEncima] = useState(false)
  const entrada = useRef<HTMLInputElement>(null)
  const id = value && typeof value === 'object' ? (value as { id: number }).id : value

  useEffect(() => {
    if (!id || medio?.id === id) return
    fetch(`${api}/${id}?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => m && setMedio(m))
      .catch(() => {})
  }, [id, api, medio?.id])

  const subir = async (archivo: File | undefined) => {
    if (!archivo) return
    if (!archivo.type.startsWith('image/'))
      return toast.error('El afiche tiene que ser una imagen.')
    setSubiendo(true)
    try {
      const datos = new FormData()
      datos.append('file', archivo)
      datos.append(
        '_payload',
        JSON.stringify({ alt: `Afiche de ${titulo?.trim() || 'la película'}` }),
      )
      const r = await fetch(api, { method: 'POST', body: datos, credentials: 'include' })
      const j = await r.json().catch(() => null)
      if (!r.ok || !j?.doc)
        throw new Error(j?.errors?.[0]?.message ?? 'No se pudo subir el afiche.')
      setMedio(j.doc)
      setValue(j.doc.id)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo subir el afiche.')
    } finally {
      setSubiendo(false)
      if (entrada.current) entrada.current.value = ''
    }
  }

  const etiqueta = typeof field.label === 'string' ? field.label : 'Afiche'
  const actual = medio?.id === id ? medio : null
  const miniatura = actual?.sizes?.w320?.url || actual?.url
  return (
    <div
      className={`field-type mp-afiche${showError ? ' error' : ''}`}
      style={
        field.admin?.width ? ({ '--field-width': field.admin.width } as CSSProperties) : undefined
      }
    >
      <span className="field-label">
        {etiqueta}
        {field.required && <span className="required">*</span>}
      </span>
      <FieldError path={path} message={errorMessage} showError={showError} />
      <input
        ref={entrada}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(e) => void subir(e.target.files?.[0])}
      />
      {id ? (
        <div className="mp-afiche__elegido">
          {miniatura ? (
            // eslint-disable-next-line @next/next/no-img-element -- miniatura del panel, ya es el tamaño de 320 px
            <img src={miniatura} alt="" className="mp-afiche__img" />
          ) : (
            <span className="mp-afiche__img" />
          )}
          <div className="mp-afiche__datos">
            <span className="mp-afiche__nombre">{actual?.filename ?? 'Afiche'}</span>
            <div className="mp-afiche__botones">
              <button
                type="button"
                className="mp-boton mp-boton--sec"
                disabled={disabled || subiendo}
                onClick={() => entrada.current?.click()}
              >
                {subiendo ? 'Subiendo…' : 'Cambiar afiche'}
              </button>
              <button
                type="button"
                className="mp-afiche__quitar"
                disabled={disabled || subiendo}
                onClick={() => setValue(null)}
              >
                Quitar
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={`mp-afiche__soltar${encima ? ' mp-afiche__soltar--encima' : ''}`}
          disabled={disabled || subiendo}
          onClick={() => entrada.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setEncima(true)
          }}
          onDragLeave={() => setEncima(false)}
          onDrop={(e) => {
            e.preventDefault()
            setEncima(false)
            void subir(e.dataTransfer.files?.[0])
          }}
        >
          {subiendo ? 'Subiendo el afiche…' : 'Elegí el afiche o arrastralo acá'}
        </button>
      )}
      {field.admin?.description && typeof field.admin.description === 'string' && (
        <p className="field-description">{field.admin.description}</p>
      )}
    </div>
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

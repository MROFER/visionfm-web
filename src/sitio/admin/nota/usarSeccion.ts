'use client'

import { useConfig, useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

const idDe = (valor: unknown) =>
  valor && typeof valor === 'object' ? (valor as { id?: unknown }).id : valor

/** El slug de la sección principal que está elegida en la ficha, para armar la dirección de la nota. */
export function useSlugDeLaSeccion(): string {
  const id = useFormFields(([campos]) => idDe(campos.seccion?.value))
  const {
    config: { routes, serverURL },
  } = useConfig()
  const [slug, setSlug] = useState('')
  useEffect(() => {
    if (id === undefined || id === null || id === '') return
    let vigente = true
    fetch(`${serverURL ?? ''}${routes.api}/secciones/${id}?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((s: { slug?: string } | null) => {
        if (vigente) setSlug(s?.slug ?? '')
      })
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [id, routes.api, serverURL])
  return id === undefined || id === null || id === '' ? '' : slug
}

/** El dominio del sitio, sin https://, para mostrar las direcciones como las ve el lector. */
export function dominioDelSitio(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL
  if (url) return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
  return typeof window === 'undefined' ? '' : window.location.host
}

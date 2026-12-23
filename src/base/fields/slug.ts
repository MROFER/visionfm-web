import type { FieldHook, TextField } from 'payload'

import { slugify, slugLibre } from '../lib/slug'

type Origen = string | ((datos: Record<string, unknown>) => string)

/**
 * La dirección (slug) se arma sola y no se muestra en ninguna ficha (22/12/2026): si alguien la tocara,
 * se romperían los enlaces ya compartidos.
 * - Mientras nunca se publicó, sigue al título: si lo corrigen, la dirección se corrige con él.
 * - Una vez publicada (o creada, en lo que no tiene borradores) queda fija, aunque cambie el título.
 * - Si `unique`, cuando ya está usada se le suma `-2`, `-3`… en vez de dar error.
 * Las importaciones, que corren sin usuario, pueden traer la suya.
 */
function slugAutomatico(desde: Origen, unico: boolean): FieldHook {
  return async ({ value, data, originalDoc, collection, req }) => {
    const actual = (originalDoc as { slug?: string } | undefined)?.slug
    const id = (originalDoc as { id?: number | string } | undefined)?.id
    if (!req.user && value) return slugify(String(value))
    if (actual && id !== undefined && collection) {
      if (!collection.versions?.drafts) return actual
      if ((originalDoc as { _status?: string })._status === 'published') return actual
      const { totalDocs } = await req.payload.count({
        collection: collection.slug as 'noticias',
        where: { and: [{ id: { equals: id } }, { _status: { equals: 'published' } }] },
        overrideAccess: true,
        req,
      })
      if (totalDocs) return actual
    }
    const datos = { ...(originalDoc ?? {}), ...(data ?? {}) } as Record<string, unknown>
    const base = slugify(typeof desde === 'function' ? desde(datos) : String(datos[desde] ?? ''))
    if (!base || !unico || !collection) return base || actual || value
    const { docs } = await req.payload.find({
      collection: collection.slug as 'noticias',
      where: {
        and: [
          { or: [{ slug: { equals: base } }, { slug: { like: `${base}-` } }] },
          ...(id !== undefined ? [{ id: { not_equals: id } }] : []),
        ],
      },
      select: { slug: true },
      depth: 0,
      limit: 0,
      pagination: false,
      overrideAccess: true,
      req,
    })
    return slugLibre(
      base,
      docs.map((d) => (d as { slug?: string }).slug ?? ''),
    )
  }
}

export function campoSlug(desde: Origen = 'titulo', opciones: Partial<TextField> = {}): TextField {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    index: true,
    ...opciones,
    admin: { ...opciones.admin, hidden: true, position: undefined },
    hooks: { beforeValidate: [slugAutomatico(desde, Boolean(opciones.unique))] },
  } as TextField
}

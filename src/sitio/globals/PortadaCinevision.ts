import type { GlobalConfig, PayloadRequest, RelationshipFieldSingleValidation, Where } from 'payload'

import { accesoFichaPorArea } from '@/base/permisos'
import { hoyEnMontevideo } from '@/sitio/lib/fecha'

type Modo = 'automatica' | 'elegir'

/** Las películas publicadas con funciones de hoy a 7 días: la misma cartelera que muestra el Inicio. */
export async function peliculasEnCartelera(req: PayloadRequest, hoy = hoyEnMontevideo()) {
  const desde = `${hoy}T00:00:00-03:00`
  const hasta = new Date(new Date(desde).getTime() + 7 * 24 * 3600_000).toISOString()
  const { docs } = await req.payload.find({
    collection: 'funciones',
    // Los borradores no salen en la cartelera
    where: {
      fechaHora: { greater_than_equal: desde, less_than: hasta },
      borrador: { not_equals: true },
    },
    limit: 500,
    depth: 0,
    pagination: false,
    select: { pelicula: true },
    req,
  })
  return [...new Set(docs.map((f) => (typeof f.pelicula === 'object' ? f.pelicula.id : f.pelicula)))]
}

// Solo se controla al elegir una película nueva: si la elegida sale de cartelera, el resto de la ficha se sigue
// pudiendo guardar y el Inicio pone sola la primera de la cartelera.
const enCartelera: RelationshipFieldSingleValidation = async (
  value,
  { siblingData, previousValue, req },
) => {
  if ((siblingData as { modoPelicula?: Modo }).modoPelicula === 'elegir' && !value)
    return 'Elegí una película o volvé a automática.'
  if (!value || value === previousValue) return true
  const id = typeof value === 'object' ? ('value' in value ? value.value : (value as { id: number }).id) : value
  const enCartel = await peliculasEnCartelera(req)
  if (!enCartel.includes(Number(id))) return 'Solo se puede destacar una película que esté en cartelera.'
  const { totalDocs } = await req.payload.count({
    collection: 'peliculas',
    where: { and: [{ id: { equals: id } }, { _status: { equals: 'published' } }] },
    req,
  })
  return totalDocs ? true : 'Solo se puede destacar una película publicada.'
}

// La película destacada del Inicio. Es de Cinevisión: la edita quien tiene "Editar todo" en el cine.
export const PortadaCinevision: GlobalConfig = {
  slug: 'portada-cinevision',
  label: 'Portada de Cinevisión',
  admin: { group: 'Cinevisión' },
  access: accesoFichaPorArea('cinevision'),
  hooks: {
    // Igual que en la portada de Noticias: solo un cambio de modo cuenta como elección en el panel;
    // si no cambió (seed, API), el modo sale de la película que llega.
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        const antes: Modo = originalDoc?.peliculaDestacada ? 'elegir' : 'automatica'
        if (data.modoPelicula !== antes) {
          if (data.modoPelicula === 'automatica') data.peliculaDestacada = null
        } else data.modoPelicula = data.peliculaDestacada ? 'elegir' : 'automatica'
        return data
      },
    ],
  },
  fields: [
    {
      name: 'modoPelicula',
      label: 'Película destacada en el Inicio',
      type: 'radio',
      virtual: true,
      options: [
        { label: 'Automática: la primera de la cartelera', value: 'automatica' },
        { label: 'Elegir una de las películas en cartelera', value: 'elegir' },
      ],
      admin: {
        // Payload deja los campos virtuales de solo lectura si no se le dice lo contrario
        readOnly: false,
        layout: 'vertical',
        description:
          'En automática va la película con la próxima función. Si la elegida sale de cartelera, el Inicio vuelve solo a la automática.',
      },
      hooks: {
        afterRead: [({ siblingData }) => (siblingData?.peliculaDestacada ? 'elegir' : 'automatica')],
      },
    },
    {
      name: 'peliculaDestacada',
      label: 'Película elegida',
      type: 'relationship',
      relationTo: 'peliculas',
      // La lista trae solo las publicadas que tienen funciones esta semana; desde acá no se crean películas
      filterOptions: async ({ req }): Promise<Where> => ({
        and: [{ _status: { equals: 'published' } }, { id: { in: await peliculasEnCartelera(req) } }],
      }),
      admin: {
        allowCreate: false,
        condition: (_, siblingData) => siblingData?.modoPelicula === 'elegir',
      },
      validate: enCartelera,
    },
  ],
}

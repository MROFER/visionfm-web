import type { GlobalConfig, RelationshipFieldSingleValidation } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos'

type Modo = 'automatica' | 'elegir'

// Sin nota elegida, el sitio pone sola la última marcada como destacada, o la última publicada.
// El modo no se guarda: sale de si hay una nota elegida, así no hace falta otra columna.
const soloPublicadas: RelationshipFieldSingleValidation = async (value, { siblingData, req }) => {
  if ((siblingData as { modoNota?: Modo }).modoNota === 'elegir' && !value)
    return 'Elegí una nota o volvé a automática.'
  if (!value) return true
  const id =
    typeof value === 'object'
      ? 'value' in value
        ? value.value
        : (value as { id: number }).id
      : value
  const { totalDocs } = await req.payload.count({
    collection: 'noticias',
    where: { and: [{ id: { equals: id } }, { _status: { equals: 'published' } }] },
    req,
  })
  return totalDocs ? true : 'Solo se puede destacar una nota publicada.'
}

// docs/04-esquema.md (portada): elegir la destacada es publicar en la portada
export const Portada: GlobalConfig = {
  slug: 'portada',
  // Se elige con la estrella de la lista de Noticias (22/12/2026): no hace falta en el menú
  admin: { group: 'Noticias', hidden: true },
  access: {
    read: () => true,
    update: ({ req }) =>
      tienePermiso(req.user as unknown as UsuarioConPermisos, 'noticias', 'publicar'),
  },
  hooks: {
    // El modo llega mezclado con lo guardado. Solo un cambio de modo cuenta como elección en el panel;
    // si no cambió (seed, API), el modo sale de la nota que llega.
    beforeValidate: [
      ({ data, originalDoc }) => {
        if (!data) return data
        const antes: Modo = originalDoc?.notaDestacada ? 'elegir' : 'automatica'
        if (data.modoNota !== antes) {
          if (data.modoNota === 'automatica') data.notaDestacada = null
        } else data.modoNota = data.notaDestacada ? 'elegir' : 'automatica'
        return data
      },
    ],
  },
  fields: [
    {
      name: 'modoNota',
      label: 'Nota destacada',
      type: 'radio',
      virtual: true,
      options: [
        { label: 'Automática: la última publicada', value: 'automatica' },
        { label: 'Elegir una de las notas publicadas', value: 'elegir' },
      ],
      admin: {
        // Payload deja los campos virtuales de solo lectura si no se le dice lo contrario
        readOnly: false,
        layout: 'vertical',
        description:
          'En automática va la última nota marcada como destacada o, si no hay, la última publicada.',
      },
      hooks: {
        afterRead: [({ siblingData }) => (siblingData?.notaDestacada ? 'elegir' : 'automatica')],
      },
    },
    {
      name: 'notaDestacada',
      label: 'Nota elegida',
      type: 'relationship',
      relationTo: 'noticias',
      // Solo se destaca lo que ya está publicado; desde acá no se crean notas
      filterOptions: { _status: { equals: 'published' } },
      admin: {
        allowCreate: false,
        condition: (_, siblingData) => siblingData?.modoNota === 'elegir',
      },
      validate: soloPublicadas,
    },
  ],
}

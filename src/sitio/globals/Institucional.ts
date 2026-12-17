import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { Block, GlobalConfig } from 'payload'

import { accesoFichaPorArea } from '@/base/permisos'

/**
 * Dónde va la línea de tiempo (el campo Historia) dentro del texto de Quiénes somos (17/12/2026). No lleva
 * campos: los años se cargan en Historia, y el bloque solo marca el lugar.
 */
const LineaDeTiempo: Block = {
  slug: 'lineaDeTiempo',
  interfaceName: 'BloqueLineaDeTiempo',
  labels: { singular: 'Línea de tiempo', plural: 'Líneas de tiempo' },
  fields: [],
}

// docs/04-esquema.md (institucional)
export const Institucional: GlobalConfig = {
  slug: 'institucional',
  admin: { group: 'Institucional' },
  access: accesoFichaPorArea('institucional'),
  fields: [
    {
      name: 'quienesSomos',
      label: 'Quiénes somos',
      type: 'richText',
      admin: {
        description:
          'El texto de la página, con un subtítulo para cada parte. La línea de tiempo va donde esté el bloque «Línea de tiempo» (se suma escribiendo "/"); si el texto no lo tiene, va al final.',
      },
      // Lo mismo que el resto de los textos, más el bloque que marca dónde va la línea de tiempo
      editor: lexicalEditor({
        admin: {
          hideGutter: true,
          placeholder: 'Empezá a escribir, o escribí "/" para ver las opciones…',
        },
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          BlocksFeature({ blocks: [LineaDeTiempo] }),
        ],
      }),
    },
    {
      name: 'hitos',
      label: 'Historia',
      type: 'array',
      admin: {
        description:
          'La línea de tiempo de Quiénes somos, en orden por año. El último dice «Hoy» si es de este año.',
      },
      fields: [
        { name: 'anio', label: 'Año', type: 'number', required: true },
        { name: 'titulo', label: 'Título', type: 'text', required: true },
        { name: 'texto', type: 'textarea' },
      ],
    },
    { name: 'serParte', label: 'Ser parte', type: 'richText' },
    { name: 'tuMusica', label: 'Tu música', type: 'richText' },
    { name: 'publicidad', type: 'richText' },
    {
      name: 'kitComercial',
      label: 'Kit comercial (PDF)',
      type: 'upload',
      relationTo: 'archivos',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
    },
  ],
}

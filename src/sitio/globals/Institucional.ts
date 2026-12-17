import type { GlobalConfig } from 'payload'

import { accesoFichaPorArea } from '@/base/permisos'

// docs/04-esquema.md (institucional)
export const Institucional: GlobalConfig = {
  slug: 'institucional',
  admin: { group: 'Institucional' },
  access: accesoFichaPorArea('institucional'),
  fields: [
    {
      name: 'fraseQuienesSomos',
      label: 'Quiénes somos: frase de apertura',
      type: 'textarea',
      admin: {
        description:
          'Va grande, debajo del título. Por ejemplo, «Una voz propia. Una historia compartida.»',
      },
    },
    {
      name: 'quienesSomos',
      label: 'Quiénes somos: texto principal',
      type: 'richText',
      admin: {
        description:
          'Va debajo de la frase de apertura. El primer párrafo sale más grande, y una cita sirve para destacar una frase.',
      },
    },
    {
      name: 'seccionesQuienesSomos',
      label: 'Quiénes somos: secciones',
      labels: { singular: 'Sección', plural: 'Secciones' },
      type: 'array',
      admin: {
        description:
          'Cada una lleva su número, una etiqueta corta y un título, con el texto al lado. Van en este orden.',
      },
      fields: [
        {
          name: 'etiqueta',
          type: 'text',
          required: true,
          admin: { placeholder: 'Nuestra historia', width: '50%' },
        },
        {
          name: 'titulo',
          label: 'Título',
          type: 'text',
          required: true,
          admin: { placeholder: 'Una historia construida a través del tiempo', width: '50%' },
        },
        { name: 'texto', type: 'richText' },
        {
          name: 'agregado',
          label: 'Debajo del texto',
          type: 'select',
          options: [
            { label: 'La línea de tiempo (campo Historia)', value: 'linea-de-tiempo' },
            { label: 'Los pilares de la identidad', value: 'pilares' },
            { label: 'Las caras del equipo y el botón a Equipo', value: 'equipo' },
          ],
        },
      ],
    },
    {
      name: 'pilares',
      label: 'Quiénes somos: pilares de la identidad',
      labels: { singular: 'Pilar', plural: 'Pilares' },
      type: 'array',
      admin: {
        description: 'Van en la sección que tenga «Los pilares de la identidad» debajo del texto.',
      },
      fields: [
        { name: 'titulo', label: 'Título', type: 'text', required: true },
        { name: 'texto', type: 'textarea' },
      ],
    },
    {
      name: 'cierreQuienesSomos',
      label: 'Quiénes somos: frase de cierre',
      type: 'textarea',
      admin: {
        description:
          'Va en el recuadro oscuro del final. Cada renglón es una línea, y la segunda sale en naranja.',
      },
    },
    {
      name: 'hitos',
      label: 'Historia',
      type: 'array',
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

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
      admin: { description: 'Una sola oración que dice qué es Visión. Va debajo del título.' },
    },
    {
      name: 'quienesSomos',
      label: 'Quiénes somos: relato',
      type: 'richText',
      admin: {
        description:
          'La historia de la radio, en párrafos cortos. Se pueden sumar fotos de archivo y, para cerrar, una cita.',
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

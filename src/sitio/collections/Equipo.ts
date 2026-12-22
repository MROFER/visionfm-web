import type { CollectionConfig } from 'payload'

import { accesoPorArea } from '@/base/permisos'

// docs/04-esquema.md (equipo)
export const Equipo: CollectionConfig = {
  slug: 'equipo',
  labels: { singular: 'Integrante', plural: 'Equipo' },
  admin: {
    // Arma la página Institucional → Equipo del sitio: va con Institucional en el panel (21/12/2026)
    group: 'Institucional',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'rol', 'grupo', 'orden'],
  },
  defaultSort: 'orden',
  access: accesoPorArea('radio', { lecturaPublica: true }),
  fields: [
    { name: 'nombre', type: 'text', required: true },
    {
      name: 'rol',
      type: 'text',
      required: true,
      admin: { description: 'Ej. "Producción y conducción".' },
    },
    {
      name: 'grupo',
      type: 'select',
      required: true,
      options: [
        { label: 'Dirección', value: 'direccion' },
        { label: 'Producción general', value: 'produccion-general' },
        { label: 'Conducción', value: 'conduccion' },
        { label: 'Columnistas', value: 'columnistas' },
        { label: 'Técnico', value: 'tecnico' },
      ],
    },
    { name: 'foto', type: 'upload', relationTo: 'medios' },
    {
      name: 'bio',
      label: 'Biografía',
      type: 'textarea',
      admin: {
        description:
          'Lo que se lee al abrir su ficha en Equipo. Los programas que conduce salen solos de cada programa (campo Conductores).',
      },
    },
    {
      name: 'frase',
      type: 'textarea',
      admin: {
        description: 'Una frase suya, sin comillas. Va destacada al final de la ficha. Opcional.',
      },
    },
    {
      name: 'frecuencia',
      type: 'select',
      options: [
        { label: 'Todas las semanas', value: 'semanal' },
        { label: 'Una vez al mes', value: 'mensual' },
      ],
      admin: {
        description: 'Cada cuánto sale su columna.',
        condition: (datos) => datos?.grupo === 'columnistas',
        width: '50%',
      },
    },
    {
      name: 'dia',
      label: 'Día',
      type: 'select',
      options: [
        { label: 'Lunes', value: 'lunes' },
        { label: 'Martes', value: 'martes' },
        { label: 'Miércoles', value: 'miercoles' },
        { label: 'Jueves', value: 'jueves' },
        { label: 'Viernes', value: 'viernes' },
        { label: 'Sábado', value: 'sabado' },
        { label: 'Domingo', value: 'domingo' },
      ],
      admin: {
        description: 'Qué día sale su columna, si es semanal.',
        condition: (datos) => datos?.grupo === 'columnistas' && datos?.frecuencia === 'semanal',
        width: '50%',
      },
    },
    {
      name: 'redes',
      type: 'array',
      labels: { singular: 'Red', plural: 'Redes' },
      fields: [
        {
          name: 'red',
          type: 'select',
          required: true,
          options: ['instagram', 'facebook', 'x', 'youtube', 'tiktok', 'linkedin', 'web'],
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'orden',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: { description: 'Orden dentro del grupo.' },
    },
  ],
}

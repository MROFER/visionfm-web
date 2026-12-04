import type { CollectionConfig } from 'payload'

export const SLUG_HISTORIAL_AVISOS = 'historialAvisos'

/**
 * Los avisos de la campana que ya se vieron o se resolvieron, para la página "Todos los avisos". Los avisos
 * se calculan con lo pendiente en el momento; este historial guarda cada uno la primera vez que aparece y
 * anota cuándo dejó de estar pendiente (src/sitio/admin/panel/historial.ts). Arranca vacío.
 */
export const HistorialAvisos: CollectionConfig = {
  slug: SLUG_HISTORIAL_AVISOS,
  labels: { singular: 'Aviso', plural: 'Historial de avisos' },
  admin: { hidden: true },
  // Lo escribe el sistema solo, al cambiar lo pendiente: no va al registro de actividad
  custom: { registroActividad: false },
  defaultSort: '-fecha',
  access: {
    // Cada uno ve solo los suyos; lo escribe solo el servidor
    read: ({ req }) => (req.user ? { usuario: { equals: req.user.id } } : false),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'usuario', type: 'relationship', relationTo: 'usuarios', required: true, index: true },
    { name: 'clave', type: 'text', required: true, index: true },
    {
      name: 'area',
      type: 'select',
      required: true,
      options: [
        { label: 'Noticias', value: 'noticias' },
        { label: 'Publicidad', value: 'publi' },
        { label: 'Mensajes', value: 'mensajes' },
      ],
    },
    { name: 'antes', type: 'text', required: true },
    { name: 'destacado', type: 'text' },
    { name: 'despues', type: 'text' },
    { name: 'etiqueta', type: 'text', required: true },
    { name: 'href', type: 'text', required: true },
    { name: 'fecha', type: 'date', required: true, index: true },
    // Vacío mientras sigue pendiente
    { name: 'resuelto', type: 'date', index: true },
  ],
}

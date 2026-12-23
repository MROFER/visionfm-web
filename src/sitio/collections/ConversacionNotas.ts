import type { Access, CollectionConfig, Where } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos'

export const SLUG_CONVERSACION = 'conversacionNotas'

/**
 * Quién ve la conversación de una nota: quien edita todas las notas ve todas; el resto, solo las de sus
 * notas. Las conversaciones son internas: no salen en el sitio ni por la API pública.
 */
export const leerConversacion: Access = ({ req }) => {
  const usuario = req.user as unknown as UsuarioConPermisos | null
  if (!usuario) return false
  if (tienePermiso(usuario, 'noticias', 'editarTodo')) return true
  const deSusNotas: Where = { 'nota.autor': { equals: usuario.id } }
  return deSusNotas
}

/**
 * La conversación interna de cada nota entre quien la escribe y quien la edita (21/12/2026): los mensajes
 * y los cambios de estado (la mandó a revisión, la devolvió, la publicó), con quién y cuándo. Se lee y se
 * escribe desde la ficha de la nota (src/sitio/conversacion/endpoints.ts), nunca a mano.
 */
export const ConversacionNotas: CollectionConfig = {
  slug: SLUG_CONVERSACION,
  labels: { singular: 'Mensaje', plural: 'Conversación de las notas' },
  admin: { hidden: true },
  custom: { registroActividad: false },
  defaultSort: 'createdAt',
  access: {
    read: leerConversacion,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'nota',
      type: 'relationship',
      relationTo: 'noticias',
      required: true,
      index: true,
    },
    // Vacío cuando lo hizo el sistema (una publicación programada)
    { name: 'autor', type: 'relationship', relationTo: 'usuarios', index: true },
    {
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'mensaje',
      options: [
        { label: 'Mensaje', value: 'mensaje' },
        { label: 'Creó la nota', value: 'creo' },
        { label: 'La mandó a revisión', value: 'envio' },
        { label: 'La reenvió a revisión', value: 'reenvio' },
        { label: 'Mandó una corrección', value: 'correccion' },
        { label: 'La devolvió', value: 'devolvio' },
        { label: 'La publicó', value: 'publico' },
      ],
    },
    { name: 'texto', type: 'textarea', maxLength: 2000 },
    // Quién ya lo vio, para el número de nuevos y la campana
    { name: 'leidoPor', type: 'relationship', relationTo: 'usuarios', hasMany: true },
  ],
}

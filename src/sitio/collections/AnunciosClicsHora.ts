import type { CollectionConfig } from 'payload'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos'

// Clics en todos los anuncios juntos, por hora: el gráfico de hoy contra ayer del inicio del panel.
// Los suma solo el servidor, en SQL, al registrar cada clic (publicidad/contador.ts). No se ve en el menú.
export const AnunciosClicsHora: CollectionConfig = {
  slug: 'anunciosClicsHora',
  labels: { singular: 'Clics por hora', plural: 'Clics por hora' },
  admin: { hidden: true, group: 'Publicidad' },
  defaultSort: '-hora',
  access: {
    read: ({ req }) => tienePermiso(req.user as unknown as UsuarioConPermisos, 'publicidad', 'ver'),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    // El comienzo de la hora, en UTC
    { name: 'hora', type: 'date', required: true, unique: true, index: true },
    { name: 'clics', type: 'number', required: true, defaultValue: 0 },
  ],
}

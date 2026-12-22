import type { CollectionConfig } from 'payload'

import { limitarTamano, MB } from '../lib/limiteSubida'
import { puedeBorrarArchivos, puedeSubir } from '../permisos'

// docs/04-esquema.md (medios). En la fase 1, con R2, los tamaños se sirven desde Cloudflare.
export const Medios: CollectionConfig = {
  slug: 'medios',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  admin: { group: 'Archivos', useAsTitle: 'alt' },
  access: {
    read: () => true,
    create: puedeSubir,
    update: puedeSubir,
    delete: puedeBorrarArchivos,
  },
  hooks: {
    beforeOperation: [limitarTamano([{ prefijo: 'image/', maximo: 15 * MB }])],
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    // El original se guarda en WebP y con 2560 px de ancho como máximo: el resto se sirve de los tamaños
    resizeOptions: { width: 2560, withoutEnlargement: true },
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      ...[320, 640, 960, 1280, 1920].map((ancho) => ({
        name: `w${ancho}`,
        width: ancho,
        withoutEnlargement: true,
        formatOptions: { format: 'webp' as const, options: { quality: 80 } },
      })),
      // Vista previa al compartir: recortada a 1200×630 desde el punto focal y en JPEG, que WhatsApp
      // muestra siempre (con WebP a veces no)
      {
        name: 'compartir',
        width: 1200,
        height: 630,
        formatOptions: { format: 'jpeg', options: { quality: 82 } },
      },
    ],
    focalPoint: true,
  },
  fields: [
    {
      name: 'alt',
      label: '¿Qué se ve en la imagen?',
      type: 'text',
      required: true,
      maxLength: 160,
      admin: {
        description:
          'Una frase corta. No se ve en el sitio: la leen las personas ciegas con su lector de pantalla, y Google.',
        // En el afiche de una película se completa solo (src/sitio/admin/cine/Afiche.tsx)
        components: { Field: '@/sitio/admin/cine/Afiche#AltDeImagen' },
      },
    },
    {
      name: 'credito',
      label: '¿De quién es la foto?',
      type: 'text',
      admin: {
        description: 'Opcional. En las notas sale debajo de la foto: «Foto: …».',
        components: { Field: '@/sitio/admin/cine/Afiche#CreditoDeImagen' },
      },
    },
    {
      // Imágenes traídas en una migración: la dirección original evita bajarlas dos veces
      name: 'origen',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, condition: (data) => Boolean(data?.origen) },
    },
  ],
}

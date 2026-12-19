import type { Payload } from 'payload'

import type { Ajuste } from '@/payload-types'

// Datos de contacto reales de Visión (19/12/2026), de la ficha que pasó Maximiliano. Lo usan `pnpm seed`, en una base
// sin cargar, y cargar-contacto.ts, en la demo.
// - WhatsApp: el 099 318 578, el celular que la radio publica en su web actual y el que figura en design/LEEME.md.
//   El sitio tiene un solo WhatsApp, así que el otro celular de la ficha (091 562 965) no va.
// - Teléfono: el fijo, para llamar.
// - Dirección: la de la radio en enfraybentos.com y en Facebook; no estaba en la ficha.
// - Redes: las direcciones que pasó, sin los parámetros de seguimiento. El enlace de Facebook para compartir lleva a
//   facebook.com/VisionFMFrayBentos.
export const CONTACTO = {
  telefono: '4562 0965',
  whatsapp: '099 318 578',
  direccion: '18 de Julio y Brasil, Fray Bentos',
  email: 'fmvision965@gmail.com',
  redes: [
    { red: 'instagram', url: 'https://www.instagram.com/radiovisionfm96.5/' },
    { red: 'facebook', url: 'https://www.facebook.com/VisionFMFrayBentos/' },
    { red: 'youtube', url: 'https://www.youtube.com/@RADIOVISION96.5' },
    { red: 'spotify', url: 'https://open.spotify.com/show/1pmlD3VB81CJiQLLJ0SW5e' },
  ],
} satisfies Partial<Ajuste>

/** Pone los datos de contacto en Ajustes, en lugar de los que haya. El stream, los correos de los formularios y el aviso propio quedan como están. */
export async function cargarContacto(payload: Payload) {
  await payload.updateGlobal({ slug: 'ajustes', data: CONTACTO })
}

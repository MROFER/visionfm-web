import { describe, expect, it } from 'vitest'

import type { Noticia } from '@/payload-types'
import { comoEnSeccion } from '@/sitio/datos/formas'

// Una nota policial que también es local (21/12/2026)
const nota = {
  id: 1,
  titulo: 'Robo en el centro',
  slug: 'robo-en-el-centro',
  bajada: 'Bajada',
  seccion: { id: 3, nombre: 'Policiales', slug: 'policiales' },
  otrasSecciones: [{ id: 1, nombre: 'Locales', slug: 'locales' }],
  fechaPublicacion: '2026-12-20T12:00:00.000Z',
  foto: 9,
} as unknown as Noticia

describe('comoEnSeccion', () => {
  it('en una de sus otras secciones la tarjeta dice esa, y el enlace sigue en la principal', () => {
    const tarjeta = comoEnSeccion(nota, 'locales')
    expect(tarjeta.seccion).toEqual({ nombre: 'Locales', slug: 'locales' })
    expect(tarjeta.href).toBe('/noticias/policiales/robo-en-el-centro')
  })
  it('en su sección principal dice la principal', () => {
    expect(comoEnSeccion(nota, 'policiales').seccion?.nombre).toBe('Policiales')
  })
})

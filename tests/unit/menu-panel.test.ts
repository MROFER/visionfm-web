import { describe, expect, it } from 'vitest'

import { areaActual, armarAreas, type Entidad } from '@/sitio/admin/panel/areas'

// Menú del panel nuevo: áreas por grupo, solo con lo que el usuario puede ver
const col = (slug: string, nombre: string, grupo: string, puedeCrear = true): Entidad => ({
  tipo: 'coleccion',
  slug,
  nombre,
  grupo,
  puedeCrear,
})

describe('menú del panel', () => {
  const entidades: Entidad[] = [
    col('noticias', 'Noticias', 'Noticias'),
    col('secciones', 'Secciones', 'Noticias'),
    { tipo: 'ficha', slug: 'portada', nombre: 'Portada', grupo: 'Noticias' },
    col('peliculas', 'Películas', 'Cinevisión', false),
    col('mensajes', 'Mensajes', 'Institucional', false),
    col('paginas', 'Páginas', 'Institucional'),
  ]
  const areas = armarAreas(entidades)

  it('arma las áreas en el orden del boceto y saca las que no tienen nada visible', () => {
    expect(areas.map((a) => a.clave)).toEqual(['noticias', 'cine', 'insti', 'mensajes'])
  })

  it('cada área lista sus colecciones y fichas con su dirección', () => {
    expect(areas[0].items).toEqual([
      { nombre: 'Noticias', href: '/admin/collections/noticias' },
      { nombre: 'Secciones', href: '/admin/collections/secciones' },
      { nombre: 'Portada', href: '/admin/globals/portada' },
    ])
  })

  it('Mensajes va en su propia área aunque en Payload esté en Institucional', () => {
    expect(areas.find((a) => a.clave === 'insti')?.items.map((i) => i.nombre)).toEqual(['Páginas'])
    expect(areas.find((a) => a.clave === 'mensajes')?.items.map((i) => i.nombre)).toEqual([
      'Mensajes',
    ])
  })

  it('el botón de crear aparece solo si puede crear', () => {
    expect(areas[0].nuevo).toEqual({
      nombre: 'Nueva nota',
      href: '/admin/collections/noticias/create',
    })
    expect(areas.find((a) => a.clave === 'cine')?.nuevo).toBeUndefined()
  })

  it('marca el área de la página abierta, también dentro de un documento', () => {
    expect(areaActual(areas, '/admin/collections/secciones/4')).toBe('noticias')
    expect(areaActual(areas, '/admin/globals/portada')).toBe('noticias')
    expect(areaActual(areas, '/admin')).toBeNull()
    expect(areaActual(areas, '/admin/collections/noticiasx')).toBeNull()
  })
})

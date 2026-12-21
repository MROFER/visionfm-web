import { describe, expect, it } from 'vitest'

import {
  areaActual,
  armarAreas,
  conPendientes,
  type Entidad,
  ubicar,
} from '@/sitio/admin/panel/areas'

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
      'Todos los mensajes',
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

  it('la ventana de cada área dice lo que espera ahí', () => {
    const con = conPendientes(areas, { noticias: 3, publi: 0 })
    const noticias = con.find((a) => a.clave === 'noticias')
    expect(noticias?.bajada).toBe('3 notas esperan revisión')
    expect(noticias?.items[0].nota).toBe('3 para revisar')
    expect(con.find((a) => a.clave === 'mensajes')?.bajada).toBe('De los formularios del sitio')
    expect(conPendientes(areas, { noticias: 1 })[0].bajada).toBe('1 nota espera revisión')
  })

  it('arriba del título van las migas: Inicio, el área si tiene varias listas, y la lista en un documento', () => {
    const inicio = { nombre: 'Inicio', href: '/admin' }
    expect(ubicar(areas, '/admin/collections/noticias')).toEqual({ migas: [inicio], actual: 'Noticias' })
    expect(ubicar(areas, '/admin/collections/noticias/7')).toEqual({
      migas: [inicio, { nombre: 'Noticias', href: '/admin/collections/noticias' }],
    })
    expect(ubicar(areas, '/admin/collections/secciones/4')).toEqual({
      migas: [inicio, { nombre: 'Noticias' }, { nombre: 'Secciones', href: '/admin/collections/secciones' }],
    })
    expect(ubicar(areas, '/admin/collections/mensajes/2')?.migas.at(-1)).toEqual({
      nombre: 'Todos los mensajes',
      href: '/admin/collections/mensajes',
    })
    expect(ubicar(areas, '/admin/account')).toEqual({ migas: [inicio], actual: 'Tu cuenta' })
    expect(ubicar(areas, '/admin')).toBeNull()
  })
})

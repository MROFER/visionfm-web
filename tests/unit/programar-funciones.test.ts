import { describe, expect, it } from 'vitest'

import { armarAreas, type Entidad, ubicar } from '@/sitio/admin/panel/areas'
import { funcionesACopiar } from '@/sitio/cinevision/semana'
import {
  analizar,
  instante,
  type Ocupada,
  primeraQueOcupa,
  seSuperponen,
} from '@/sitio/cinevision/superposicion'

// Programar funciones: Cinevisión tiene una sala y dos funciones no pueden estar en pantalla a la vez
const ya = (
  id: number,
  fecha: string,
  hora: string,
  duracion = 100,
  borrador = false,
): Ocupada => ({
  id,
  pelicula: 9,
  titulo: 'Coco',
  inicio: instante(fecha, hora),
  duracion,
  borrador,
})
const fila = (id: number, fecha: string, hora: string) => ({
  id,
  fecha,
  hora,
  idioma: 'doblada',
  formato: '2d',
})
const peli = { id: 1, duracion: 120 }

describe('superposición de funciones', () => {
  it('la hora es la de Montevideo', () => {
    expect(new Date(instante('2026-12-07', '19:00')).toISOString()).toBe('2026-12-07T22:00:00.000Z')
  })

  it('se cruzan si una empieza antes de que termine la otra; pegadas no', () => {
    const a = { inicio: instante('2026-12-07', '19:00'), duracion: 120 }
    expect(seSuperponen(a, { inicio: instante('2026-12-07', '20:59'), duracion: 90 })).toBe(true)
    expect(seSuperponen(a, { inicio: instante('2026-12-07', '21:00'), duracion: 90 })).toBe(false)
    expect(seSuperponen(a, { inicio: instante('2026-12-07', '17:30'), duracion: 90 })).toBe(false)
  })

  it('solo una publicada ocupa la sala, y la propia función no cuenta', () => {
    const f = { inicio: instante('2026-12-07', '19:30'), duracion: 90 }
    expect(primeraQueOcupa(f, [ya(1, '2026-12-07', '19:00', 100, true)])).toBeUndefined()
    expect(primeraQueOcupa(f, [ya(1, '2026-12-07', '19:00')])?.id).toBe(1)
    expect(primeraQueOcupa(f, [ya(1, '2026-12-07', '19:00')], 1)).toBeUndefined()
  })

  it('marca las filas que se cruzan y anticipa cuáles quedan en borrador', () => {
    const an = analizar(
      [
        fila(1, '2026-12-07', '18:00'),
        fila(2, '2026-12-08', '19:00'),
        fila(3, '2026-12-08', '20:00'),
        fila(4, '2026-12-09', ''),
      ],
      peli,
      [ya(10, '2026-12-07', '19:00')],
    )
    expect(an.completas.map((a) => a.id)).toEqual([1, 2, 3])
    expect(an.choques.get(1)?.map((c) => c.con.id)).toEqual([10])
    expect(an.choques.get(2)?.map((c) => c.nueva)).toEqual([true])
    expect(an.conChoque).toBe(3)
    // De las dos nuevas que se cruzan, la primera se publica y la segunda queda en borrador
    expect([...an.enBorrador]).toEqual([1, 3])
  })

  it('no repite una función que ya existe ni una fila repetida', () => {
    const existente = { ...ya(10, '2026-12-07', '19:00'), pelicula: 1 }
    const an = analizar(
      [
        fila(1, '2026-12-07', '19:00'),
        fila(2, '2026-12-08', '19:00'),
        fila(3, '2026-12-08', '19:00'),
      ],
      peli,
      [existente],
    )
    expect(an.aCrear.map((a) => a.id)).toEqual([2])
    expect(an.choques.get(1)?.[0].igual).toBe(true)
  })
})

describe('copiar una semana', () => {
  it('corre las funciones las semanas que se pidan', () => {
    const origen = [
      { pelicula: 1, fechaHora: '2026-11-30T22:00:00.000Z', idioma: 'doblada', formato: '2d' },
    ]
    expect(funcionesACopiar(origen, [], 2)[0].fechaHora).toBe('2026-12-14T22:00:00.000Z')
  })
})

describe('Programar funciones en el menú', () => {
  const entidades: Entidad[] = [
    {
      tipo: 'coleccion',
      slug: 'peliculas',
      nombre: 'Películas',
      grupo: 'Cinevisión',
      puedeCrear: true,
    },
    {
      tipo: 'coleccion',
      slug: 'funciones',
      nombre: 'Funciones',
      grupo: 'Cinevisión',
      puedeCrear: true,
    },
  ]

  it('no va en el menú, pero es el botón de crear del área', () => {
    const cine = armarAreas(entidades).find((a) => a.clave === 'cine')
    // Ya está como botón en Funciones y en cada película (22/12/2026)
    expect(cine?.items.map((i) => i.nombre)).toEqual(['Películas', 'Funciones'])
    expect(cine?.nuevo).toEqual({
      nombre: 'Programar funciones',
      href: '/admin/collections/funciones/programar',
    })
  })

  it('no aparece si no puede crear funciones', () => {
    const cine = armarAreas(entidades.map((e) => ({ ...e, puedeCrear: false }))).find(
      (a) => a.clave === 'cine',
    )
    expect(cine?.items.map((i) => i.nombre)).toEqual(['Películas', 'Funciones'])
    expect(cine?.nuevo).toBeUndefined()
  })

  it('va en el orden en que se arma el cine, con Boletería al final', () => {
    const del = (slug: string, nombre: string, tipo: Entidad['tipo'] = 'coleccion'): Entidad => ({
      tipo,
      slug,
      nombre,
      grupo: 'Cinevisión',
      puedeCrear: true,
    })
    const cine = armarAreas(
      [
        ...entidades,
        del('salas', 'Salas'),
        del('tiposEntrada', 'Tipos de entrada'),
        del('listasPrecios', 'Listas de precios'),
        del('cinevision', 'Cinevisión', 'ficha'),
      ],
      '/admin',
      ['vender'],
    ).find((a) => a.clave === 'cine')
    expect(cine?.items.map((i) => i.nombre)).toEqual([
      'Salas',
      'Películas',
      'Funciones',
      'Tipos de entrada',
      'Listas de precios',
      'Cinevisión',
      'Boletería',
    ])
  })

  it('Boletería va a su pantalla, para quien puede vender aunque no vea nada más del cine', () => {
    const conVenta = armarAreas(entidades, '/admin', ['vender']).find((a) => a.clave === 'cine')
    expect(conVenta?.items.at(-1)).toEqual({ nombre: 'Boletería', href: '/admin/boleteria' })

    // El usuario de la boletería no ve las colecciones del cine: el área tiene solo la Boletería
    const boleteria = armarAreas([], '/admin', ['vender'])
    expect(boleteria.map((a) => a.clave)).toEqual(['cine'])
    expect(boleteria[0].items).toEqual([{ nombre: 'Boletería', href: '/admin/boleteria' }])
    expect(boleteria[0].nuevo).toBeUndefined()
    expect(ubicar(boleteria, '/admin/boleteria')).toEqual({
      migas: [{ nombre: 'Inicio', href: '/admin' }],
      actual: 'Boletería',
    })
    expect(armarAreas([], '/admin', [])).toEqual([])
  })

  it('arriba del título van las migas Inicio › Cinevisión › Funciones', () => {
    expect(ubicar(armarAreas(entidades), '/admin/collections/funciones/programar')).toEqual({
      migas: [
        { nombre: 'Inicio', href: '/admin' },
        { nombre: 'Cinevisión' },
        { nombre: 'Funciones', href: '/admin/collections/funciones' },
      ],
    })
  })
})

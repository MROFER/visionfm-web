import { describe, expect, it } from 'vitest'

import { curva } from '@/sitio/admin/inicio/InicioCliente'
import {
  enTramos,
  esResuelto,
  inicioDelDia,
  lunesQueViene,
  textoFunciones,
  titularPendientes,
} from '@/sitio/admin/inicio/datos'

describe('inicio del panel', () => {
  it('el titular cuenta los pendientes', () => {
    expect(titularPendientes(0)).toBe('Nada espera por vos')
    expect(titularPendientes(1)).toBe('Una cosa espera por vos')
    expect(titularPendientes(4)).toBe('Cuatro cosas esperan por vos')
    expect(titularPendientes(9)).toBe('9 cosas esperan por vos')
  })

  it('el lunes que viene nunca es hoy', () => {
    expect(lunesQueViene('2026-12-02')).toBe('2026-12-07') // miércoles
    expect(lunesQueViene('2026-12-06')).toBe('2026-12-07') // domingo
    expect(lunesQueViene('2026-12-07')).toBe('2026-12-14') // lunes
  })

  it('el día de Montevideo empieza a las 03:00 UTC', () => {
    expect(inicioDelDia('2026-12-02').toISOString()).toBe('2026-12-02T03:00:00.000Z')
  })

  it('resume las funciones de hoy', () => {
    expect(textoFunciones([])).toBe('Cinevisión: hoy no hay funciones')
    expect(
      textoFunciones([
        { pelicula: 'Río abajo', fechaHora: '2026-12-02T22:00:00.000Z' },
        { pelicula: 'Río abajo', fechaHora: '2026-12-03T00:30:00.000Z' },
      ]),
    ).toBe('Cinevisión: Río abajo a las 19:00 y 21:30')
    expect(
      textoFunciones([
        { pelicula: 'Río abajo', fechaHora: '2026-12-02T22:00:00.000Z' },
        { pelicula: 'Otra', fechaHora: '2026-12-03T00:30:00.000Z' },
      ]),
    ).toBe('Cinevisión: 2 funciones hoy, la primera a las 19:00')
  })

  it('suma los clics en tramos de dos horas y deja vacío lo que no pasó', () => {
    const tramos = enTramos(
      [
        { hora: '2026-12-02T03:00:00.000Z', clics: 2 }, // 00 h
        { hora: '2026-12-02T04:00:00.000Z', clics: 3 }, // 01 h
        { hora: '2026-12-02T13:00:00.000Z', clics: 5 }, // 10 h
        { hora: '2026-12-01T23:00:00.000Z', clics: 9 }, // ayer
      ],
      '2026-12-02',
      new Date('2026-12-02T14:30:00.000Z'), // 11:30
    )
    expect(tramos).toEqual([5, 0, 0, 0, 0, 5, null, null, null, null, null, null])
    expect(enTramos([], '2026-12-02')).toEqual(Array(12).fill(0))
  })

  it('cuenta como resuelto solo lo que saca algo de los pendientes', () => {
    const r = (x: object) => ({ accion: 'editar', ...x })
    expect(
      esResuelto(
        r({
          coleccion: 'noticias',
          campos: ['estadoEditorial'],
          antes: { estadoEditorial: 'en-revision' },
        }),
      ),
    ).toBe(true)
    expect(
      esResuelto(
        r({
          coleccion: 'noticias',
          campos: ['estadoEditorial'],
          antes: { estadoEditorial: 'borrador' },
        }),
      ),
    ).toBe(false)
    expect(
      esResuelto(r({ coleccion: 'mensajes', campos: ['estado'], antes: { estado: 'nuevo' } })),
    ).toBe(true)
    expect(esResuelto(r({ coleccion: 'anuncios', campos: ['hasta'] }))).toBe(true)
    expect(esResuelto(r({ coleccion: 'anuncios', campos: ['nombre'] }))).toBe(false)
    expect(esResuelto({ accion: 'crear', coleccion: 'funciones' })).toBe(true)
    expect(esResuelto(r({ coleccion: 'usuarios', campos: ['nombre'] }))).toBe(false)
  })

  it('la curva del gráfico pasa por todos los puntos', () => {
    expect(curva([])).toBe('')
    const d = curva([
      [0, 10],
      [10, 0],
      [20, 10],
    ])
    expect(d.startsWith('M0.0 10.0')).toBe(true)
    expect(d).toContain(' 10.0 0.0 C')
    expect(d.endsWith(' 20.0 10.0')).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'

import {
  estadoEstreno,
  etiquetaDeEstreno,
  tramosDelEstreno,
  ultimoDiaDeEstreno,
} from '@/sitio/cinevision/estreno'

describe('estado de estreno de una película', () => {
  const fecha = '2026-12-30T12:00:00.000Z'
  it('antes de la fecha es próximo estreno', () => {
    expect(estadoEstreno(fecha, '2026-12-29')).toBe('proximo')
  })
  it('la primera semana es estreno, contando el día del estreno', () => {
    expect(estadoEstreno(fecha, '2026-12-30')).toBe('estreno')
    expect(estadoEstreno(fecha, '2027-01-05')).toBe('estreno')
    expect(ultimoDiaDeEstreno(fecha)).toBe('2027-01-05')
  })
  it('después, y sin fecha, queda en cartelera', () => {
    expect(estadoEstreno(fecha, '2027-01-06')).toBe('cartelera')
    expect(estadoEstreno(null, '2027-01-06')).toBe('cartelera')
  })
})

describe('etiquetaDeEstreno', () => {
  const fechaEstreno = '2026-12-30T23:00:00.000Z'

  it('lleva la elegida, solo su primera semana', () => {
    const p = { fechaEstreno }
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'estreno' }, '2026-12-30')).toBe('Estreno')
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'reestreno' }, '2026-12-30')).toBe(
      'Reestreno',
    )
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'estreno' }, '2027-01-06')).toBeNull()
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'estreno' }, '2026-12-29')).toBeNull()
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'sin' }, '2026-12-30')).toBeNull()
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: null }, '2026-12-30')).toBeNull()
  })
})

describe('tramosDelEstreno', () => {
  it('con etiqueta: Próximamente, la etiqueta 7 días y En cartelera', () => {
    expect(tramosDelEstreno('2026-12-30T12:00:00.000Z', 'estreno')).toEqual([
      { estado: 'proximo', nombre: 'Próximamente', cuando: 'Hasta el 29/12' },
      { estado: 'estreno', nombre: 'Estreno', cuando: 'Del 30/12 al 05/01' },
      { estado: 'cartelera', nombre: 'En cartelera', cuando: 'Desde el 06/01' },
    ])
  })

  it('sin etiqueta: Próximamente y En cartelera desde la fecha', () => {
    expect(tramosDelEstreno('2026-12-30T12:00:00.000Z', 'sin')).toEqual([
      { estado: 'proximo', nombre: 'Próximamente', cuando: 'Hasta el 29/12' },
      { estado: 'cartelera', nombre: 'En cartelera', cuando: 'Desde el 30/12' },
    ])
  })
})

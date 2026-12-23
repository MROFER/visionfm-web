import { describe, expect, it } from 'vitest'

import {
  estadoEstreno,
  etiquetaDeEstreno,
  fechasDeFunciones,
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

describe('fechasDeFunciones', () => {
  it('sin funciones no hay fechas', () => {
    expect(fechasDeFunciones([])).toBeNull()
  })

  it('funciones seguidas son una sola tanda', () => {
    const f = fechasDeFunciones([
      '2027-01-10T23:00:00.000Z',
      '2026-12-30T23:00:00.000Z',
      '2027-01-25T23:00:00.000Z',
    ])
    expect(f).toEqual({
      inicioTanda: '2026-12-30T23:00:00.000Z',
      primera: '2026-12-30T23:00:00.000Z',
      ultima: '2027-01-25T23:00:00.000Z',
    })
  })

  it('más de 30 días sin funciones empieza otra tanda', () => {
    const f = fechasDeFunciones(['2026-10-01T23:00:00.000Z', '2026-12-30T23:00:00.000Z'])
    expect(f?.inicioTanda).toBe('2026-12-30T23:00:00.000Z')
    expect(f?.primera).toBe('2026-10-01T23:00:00.000Z')
    // Justo 30 días después sigue siendo la misma
    expect(
      fechasDeFunciones(['2026-12-01T23:00:00.000Z', '2026-12-31T23:00:00.000Z'])?.inicioTanda,
    ).toBe('2026-12-01T23:00:00.000Z')
  })
})

describe('etiquetaDeEstreno', () => {
  const fechaEstreno = '2026-12-30T23:00:00.000Z'

  it('la primera tanda lleva la elegida, solo su primera semana', () => {
    const p = { fechaEstreno, primeraFuncion: fechaEstreno }
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'estreno' }, '2026-12-30')).toBe('Estreno')
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'reestreno' }, '2026-12-30')).toBe(
      'Reestreno',
    )
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'estreno' }, '2027-01-06')).toBeNull()
    expect(etiquetaDeEstreno({ ...p, etiquetaEstreno: 'estreno' }, '2026-12-29')).toBeNull()
  })

  it('cuando vuelve después de una pausa es Reestreno, elijan lo que elijan', () => {
    const p = {
      fechaEstreno,
      primeraFuncion: '2026-09-01T23:00:00.000Z',
      etiquetaEstreno: 'estreno',
    }
    expect(etiquetaDeEstreno(p, '2026-12-31')).toBe('Reestreno')
  })
})

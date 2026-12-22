import { describe, expect, it } from 'vitest'

import {
  choquesCon,
  diasCortos,
  franjasSePisan,
  horarioCorto,
  reemplazaA,
  seSuperponen,
  validarHorario,
} from '@/sitio/lib/grilla'

describe('grilla', () => {
  it('detecta superposición el mismo día', () => {
    expect(
      seSuperponen(
        { dias: ['lun'], inicio: '07:00', fin: '09:00' },
        { dias: ['lun', 'mar'], inicio: '08:30', fin: '10:00' },
      ),
    ).toBe(true)
  })

  it('no cuenta los programas que se tocan en el borde', () => {
    expect(
      seSuperponen(
        { dias: ['lun'], inicio: '07:00', fin: '09:00' },
        { dias: ['lun'], inicio: '09:00', fin: '10:00' },
      ),
    ).toBe(false)
  })

  it('no cuenta días distintos', () => {
    expect(
      seSuperponen(
        { dias: ['sab'], inicio: '07:00', fin: '09:00' },
        { dias: ['dom'], inicio: '07:00', fin: '09:00' },
      ),
    ).toBe(false)
  })

  it('trata 00:00 como fin de día', () => {
    expect(
      seSuperponen(
        { dias: ['vie'], inicio: '22:00', fin: '00:00' },
        { dias: ['vie'], inicio: '23:00', fin: '23:30' },
      ),
    ).toBe(true)
    expect(validarHorario({ dias: ['vie'], inicio: '22:00', fin: '00:00' })).toBeNull()
  })

  it('rechaza horas mal escritas o al revés', () => {
    expect(validarHorario({ dias: ['lun'], inicio: '7:00', fin: '09:00' })).toMatch(/HH:MM/)
    expect(validarHorario({ dias: ['lun'], inicio: '10:00', fin: '09:00' })).toMatch(/medianoche/)
    expect(validarHorario({ dias: [], inicio: '07:00', fin: '09:00' })).toMatch(/día/)
  })

  it('nombra los programas que chocan', () => {
    const otros = [
      {
        nombre: 'La mañana',
        horarios: [{ dias: ['lun' as const], inicio: '06:00', fin: '09:00' }],
      },
      {
        nombre: 'Deportiva',
        horarios: [{ dias: ['sab' as const], inicio: '15:00', fin: '18:00' }],
      },
    ]
    expect(choquesCon([{ dias: ['lun'], inicio: '08:00', fin: '10:00' }], otros)).toEqual([
      'La mañana',
    ])
  })
})

describe('cambios de programación', () => {
  const programas = [
    {
      nombre: 'Tarde de sábado',
      horarios: [{ dias: ['sab' as const], inicio: '14:00', fin: '18:00' }],
    },
    { nombre: 'Noche', horarios: [{ dias: ['sab' as const], inicio: '18:00', fin: '00:00' }] },
  ]

  it('dice qué programa tapa y qué pedazo', () => {
    // 26/12/2026 es sábado
    expect(reemplazaA(programas, '2026-12-26', '15:00', '17:00')).toEqual([
      { nombre: 'Tarde de sábado', inicio: '15:00', fin: '17:00' },
    ])
    expect(reemplazaA(programas, '2026-12-26', '17:00', '00:00')).toEqual([
      { nombre: 'Tarde de sábado', inicio: '17:00', fin: '18:00' },
      { nombre: 'Noche', inicio: '18:00', fin: '00:00' },
    ])
    expect(reemplazaA(programas, '2026-12-27', '15:00', '17:00')).toEqual([])
  })

  it('dos cambios se pisan si se cruzan, no si se tocan', () => {
    expect(
      franjasSePisan({ inicio: '15:00', fin: '17:00' }, { inicio: '16:00', fin: '18:00' }),
    ).toBe(true)
    expect(
      franjasSePisan({ inicio: '15:00', fin: '17:00' }, { inicio: '17:00', fin: '18:00' }),
    ).toBe(false)
  })
})

describe('horario corto de un programa', () => {
  it('junta los días seguidos y separa los horarios', () => {
    expect(diasCortos(['lun', 'mar', 'mie', 'jue', 'vie'])).toBe('Lun a Vie')
    expect(diasCortos(['lun', 'mie', 'vie'])).toBe('Lun, Mié, Vie')
    expect(diasCortos(['sab', 'dom'])).toBe('Sáb, Dom')
    expect(diasCortos(['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'])).toBe('Todos los días')
    expect(
      horarioCorto([
        { dias: ['lun', 'mar', 'mie', 'jue', 'vie'], inicio: '07:00', fin: '09:00' },
        { dias: ['sab'], inicio: '10:00', fin: '12:00' },
      ]),
    ).toBe('Lun a Vie 07:00–09:00 · Sáb 10:00–12:00')
    const semana = ['lun', 'mar', 'mie', 'jue', 'vie'] as const
    expect(
      horarioCorto([
        { dias: [...semana], inicio: '13:00', fin: '14:00' },
        { dias: [...semana], inicio: '07:00', fin: '09:00' },
        { dias: ['dom'], inicio: '10:00', fin: '12:00' },
      ]),
    ).toBe('Lun a Vie 07:00–09:00 | 13:00–14:00 · Dom 10:00–12:00')
  })
})

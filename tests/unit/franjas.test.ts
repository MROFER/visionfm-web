import { describe, expect, it } from 'vitest'

import { franjasDelDia } from '@/sitio/lib/franjas'

const p = (nombre: string, inicio: string, fin: string, dias: ('lun' | 'sab')[] = ['lun']) => ({
  nombre,
  horarios: [{ dias, inicio, fin }],
})

describe('franjas de Programación', () => {
  const grilla = [
    p('Conectados', '10:00', '12:00'),
    p('Misión de vida', '06:00', '06:15'),
    p('Bocaditos', '12:55', '13:00'),
    { nombre: 'Sirenas', horarios: [{ dias: ['lun' as const], inicio: '17:00', fin: '17:35' }, { dias: ['lun' as const], inicio: '19:30', fin: '20:00' }] },
    p('Jazz a la radio', '23:00', '00:00'),
    p('Madrugada', '02:00', '04:00'),
    p('Solo sábado', '08:00', '09:00', ['sab']),
  ]
  const franjas = franjasDelDia(grilla)

  it('arma las cuatro franjas con su horario', () => {
    expect(franjas.map((f) => [f.titulo, f.horario, f.oscura])).toEqual([
      ['Nuestras mañanas', 'De 06 a 12', false],
      ['Nuestras tardes', 'De 12 a 19', false],
      ['Nuestras noches', 'De 19 a 00', true],
      ['Nuestras madrugadas', 'De 00 a 06', true],
    ])
  })

  it('pone cada programa en su franja, por hora, sin los microprogramas ni otros días', () => {
    expect(franjas[0].programas).toEqual([
      { inicio: '06:00', nombre: 'Misión de vida' },
      { inicio: '10:00', nombre: 'Conectados' },
    ])
    expect(franjas[1].programas).toEqual([{ inicio: '17:00', nombre: 'Sirenas' }])
    expect(franjas[2].programas.map((x) => x.nombre)).toEqual(['Sirenas', 'Jazz a la radio'])
    expect(franjas[3].programas.map((x) => x.nombre)).toEqual(['Madrugada'])
  })
})

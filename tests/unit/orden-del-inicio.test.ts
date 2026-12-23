import { describe, expect, it } from 'vitest'

import { ordenDelInicio } from '@/sitio/cinevision/ordenDelInicio'

// El bloque de Cinevisión del Inicio: las elegidas primero, en su orden; el resto por la próxima función
describe('orden del bloque de Cinevisión', () => {
  const cartelera = [7, 6, 5, 9, 10]

  it('sin elegidas, queda la cartelera por la próxima función', () => {
    expect(ordenDelInicio(cartelera, [])).toEqual([7, 6, 5, 9, 10])
  })

  it('las elegidas van primero y en su orden, sin repetirse', () => {
    expect(ordenDelInicio(cartelera, [9, 5, 7])).toEqual([9, 5, 7, 6, 10])
  })

  it('una elegida que salió de cartelera se saltea y su lugar lo toma la siguiente', () => {
    expect(ordenDelInicio(cartelera, [3, 10])).toEqual([10, 7, 6, 5, 9])
  })

  it('con dos películas, salen solo esas dos', () => {
    expect(ordenDelInicio([7, 6], [6])).toEqual([6, 7])
  })
})

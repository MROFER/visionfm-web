import { describe, expect, it } from 'vitest'

import { minutos } from '@/sitio/admin/entrevistas/minutos'

describe('duración de una entrevista', () => {
  it('se lee en minutos y segundos, con horas si pasa de una', () => {
    expect(minutos(754)).toBe('12:34')
    expect(minutos(5)).toBe('0:05')
    expect(minutos(3725)).toBe('1:02:05')
  })
  it('sin duración no muestra nada', () => {
    expect(minutos(null)).toBe('')
    expect(minutos(0)).toBe('')
  })
})

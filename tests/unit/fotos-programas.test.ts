import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { slugify } from '@/base/lib/slug'
import { PROGRAMAS } from '@/seed/datos'
import { archivoDeFoto, CARPETA_FOTOS } from '@/seed/fotos-programas'

describe('placas de los programas', () => {
  it('cada placa es de un programa de la grilla', () => {
    const slugs = new Set(PROGRAMAS.map((p) => slugify(p.nombre)))
    const archivos = readdirSync(CARPETA_FOTOS)
    expect(archivos.length).toBeGreaterThan(30)
    for (const a of archivos) expect(slugs.has(a.replace(/\.webp$/, '')), a).toBe(true)
  })

  it('encuentra la placa por el nombre del programa, con tildes', () => {
    expect(archivoDeFoto('Visión temprana')).toMatch(/vision-temprana\.webp$/)
    expect(archivoDeFoto('Anita y las chicas del country')).toBeUndefined()
  })
})

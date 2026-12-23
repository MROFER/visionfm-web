import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Pelicula } from '@/payload-types'

// Destacadas de Cinevisión: hasta 3 películas que salen primero en el Inicio, elegidas entre las de la cartelera
let payload: Payload
let enCartelera: Pelicula
let sinFunciones: Pelicula
let borrador: Pelicula
let otra: Pelicula

const leer = () => payload.findGlobal({ slug: 'portada-cinevision', depth: 0 })
const guardar = (data: Record<string, unknown>) =>
  payload.updateGlobal({ slug: 'portada-cinevision', data })

beforeAll(async () => {
  payload = await getPayload({ config })
  await guardar({ peliculasDestacadas: [] })
  await payload.delete({ collection: 'funciones', where: { id: { exists: true } } })
  const png = await sharp({ create: { width: 60, height: 90, channels: 3, background: '#333' } })
    .png()
    .toBuffer()
  const afiche = await payload.create({
    collection: 'medios',
    data: { alt: 'Afiche' },
    file: { data: png, mimetype: 'image/png', name: 'afiche-portada-cine.png', size: png.length },
  })
  const pelicula = (titulo: string, _status: 'published' | 'draft') =>
    payload.create({
      collection: 'peliculas',
      draft: _status === 'draft',
      data: {
        titulo: `${titulo} ${Date.now()}`,
        slug: '',
        genero: 'Drama',
        duracion: 100,
        calificacion: 'atp',
        idiomas: ['subtitulada'],
        formatos: ['2d'],
        sinopsis: 'Prueba.',
        afiche: afiche.id,
        _status,
      },
    })
  enCartelera = await pelicula('En cartelera', 'published')
  sinFunciones = await pelicula('Sin funciones', 'published')
  borrador = await pelicula('Borrador', 'draft')
  otra = await pelicula('Otra en cartelera', 'published')
  // Cada una en otro horario: una sala, y una función que se superpone queda en borrador
  const manana = Date.now() + 24 * 3600_000
  for (const [i, p] of [enCartelera, borrador, otra].entries()) {
    await payload.create({
      collection: 'funciones',
      data: {
        pelicula: p.id,
        fechaHora: new Date(manana + i * 3 * 3600_000).toISOString(),
        idioma: 'subtitulada',
        formato: '2d',
      },
    })
  }
})

afterAll(async () => {
  await guardar({ peliculasDestacadas: [] })
  await payload.delete({ collection: 'funciones', where: { id: { exists: true } } })
  for (const p of [enCartelera, sinFunciones, borrador, otra]) {
    if (p) await payload.delete({ collection: 'peliculas', id: p.id })
  }
})

describe('destacadas de Cinevisión', () => {
  it('sin elegir, la lista queda vacía (Automática)', async () => {
    expect((await leer()).peliculasDestacadas ?? []).toEqual([])
  })

  it('se pueden elegir películas publicadas en cartelera, en orden', async () => {
    await guardar({ peliculasDestacadas: [otra.id, enCartelera.id] })
    expect((await leer()).peliculasDestacadas).toEqual([otra.id, enCartelera.id])
  })

  it('una película no puede estar dos veces', async () => {
    await expect(guardar({ peliculasDestacadas: [otra.id, otra.id] })).rejects.toThrow()
  })

  it('una película sin funciones esta semana no se puede elegir', async () => {
    await expect(guardar({ peliculasDestacadas: [sinFunciones.id] })).rejects.toThrow()
  })

  it('un borrador no se puede elegir aunque tenga funciones', async () => {
    await expect(guardar({ peliculasDestacadas: [borrador.id] })).rejects.toThrow()
  })

  it('si una elegida sale de cartelera, la lista se sigue pudiendo guardar', async () => {
    await guardar({ peliculasDestacadas: [enCartelera.id] })
    await payload.delete({
      collection: 'funciones',
      where: { pelicula: { equals: enCartelera.id } },
    })
    await expect(guardar({})).resolves.toBeTruthy()
    expect((await leer()).peliculasDestacadas).toEqual([enCartelera.id])
  })
})

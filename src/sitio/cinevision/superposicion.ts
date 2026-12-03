import { DESFASAJE } from './semana'

// Cinevisión tiene una sala: dos funciones no pueden estar en pantalla al mismo tiempo. Cada función
// ocupa desde su hora hasta que termina la película (la duración de la ficha).

const MINUTO = 60_000

export type Ocupada = {
  id: number | string
  pelicula: number | string
  titulo: string
  inicio: number
  duracion: number
  borrador: boolean
}

export type Nueva = {
  /** La fila de Programar funciones */
  id: number
  fecha: string
  hora: string
  idioma: string
  formato: string
  pelicula: number | string
  inicio: number
  duracion: number
}

export type Choque = { con: Ocupada | Nueva; nueva: boolean; igual: boolean }

/** El instante de una fecha (`AAAA-MM-DD`) y hora (`HH:MM`) de Montevideo. */
export const instante = (fecha: string, hora: string) =>
  Date.parse(`${fecha}T${hora}:00${DESFASAJE}`)

export const finDe = (f: { inicio: number; duracion: number }) => f.inicio + f.duracion * MINUTO

export const seSuperponen = (
  a: { inicio: number; duracion: number },
  b: { inicio: number; duracion: number },
) => a.inicio < finDe(b) && b.inicio < finDe(a)

/** La misma película a la misma hora: no se crea dos veces. */
export const esLaMisma = (
  a: { pelicula: number | string; inicio: number },
  b: { pelicula: number | string; inicio: number },
) => String(a.pelicula) === String(b.pelicula) && a.inicio === b.inicio

/** La primera función publicada que se cruza con `f`. Mientras exista, `f` no se puede publicar. */
export function primeraQueOcupa(
  f: { inicio: number; duracion: number },
  otras: Ocupada[],
  sinId?: number | string,
) {
  return otras
    .filter((o) => !o.borrador && String(o.id) !== String(sinId) && seSuperponen(f, o))
    .sort((a, b) => a.inicio - b.inicio)[0]
}

type Fila = { id: number; fecha: string; hora: string; idioma: string; formato: string }

/**
 * Las filas de Programar funciones contra lo que ya está creado: con qué se cruza cada una, cuáles se
 * van a crear (las repetidas no) y cuántas van a quedar en borrador. Se crean de la más temprana a la
 * más tarde, así que de dos nuevas que se cruzan entre sí queda publicada la primera.
 */
export function analizar(
  filas: Fila[],
  pelicula: { id: number | string; duracion: number },
  existentes: Ocupada[],
) {
  const completas: Nueva[] = filas
    .filter((f) => f.fecha && f.hora)
    .map((f) => ({
      ...f,
      pelicula: pelicula.id,
      inicio: instante(f.fecha, f.hora),
      duracion: pelicula.duracion,
    }))
  const choques = new Map<number, Choque[]>()
  for (const a of completas) {
    const lista: Choque[] = []
    for (const b of existentes) {
      const igual = esLaMisma(a, b)
      if (igual || (!b.borrador && seSuperponen(a, b))) lista.push({ con: b, nueva: false, igual })
    }
    for (const b of completas) {
      if (b.id !== a.id && seSuperponen(a, b))
        lista.push({ con: b, nueva: true, igual: esLaMisma(a, b) })
    }
    lista.sort((x, y) => x.con.inicio - y.con.inicio)
    choques.set(a.id, lista)
  }

  const aCrear: Nueva[] = []
  for (const a of completas) {
    if (existentes.some((b) => esLaMisma(a, b)) || aCrear.some((b) => esLaMisma(a, b))) continue
    aCrear.push(a)
  }

  const publicadas = existentes.filter((o) => !o.borrador)
  const enBorrador = new Set<number>()
  for (const a of [...aCrear].sort((x, y) => x.inicio - y.inicio)) {
    if (publicadas.some((o) => seSuperponen(a, o))) enBorrador.add(a.id)
    else publicadas.push({ ...a, titulo: '', borrador: false })
  }

  return {
    completas,
    choques,
    aCrear,
    enBorrador,
    conChoque: completas.filter((a) => choques.get(a.id)?.length).length,
  }
}

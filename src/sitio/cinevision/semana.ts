import { diaEnMontevideo, sumarDias } from '../publicidad/fechas'

// Semanas de la cartelera, de lunes a domingo en hora de Montevideo.
// Uruguay no tiene horario de verano desde 2015: el desfasaje es siempre -03:00.
export const DESFASAJE = '-03:00'

/** El lunes de la semana de `dia` (`AAAA-MM-DD`). */
export function lunesDe(dia: string) {
  const [a, m, d] = dia.split('-').map(Number)
  const diaSemana = new Date(Date.UTC(a, m - 1, d)).getUTCDay() // 0 = domingo
  return sumarDias(dia, -((diaSemana + 6) % 7))
}

/** El lunes de la semana en curso en Montevideo. */
export const lunesActual = (ahora = new Date()) => lunesDe(diaEnMontevideo(ahora))

/** Inicio y fin de la semana como instantes (fin excluido), para consultar `fechaHora`. */
export function rangoSemana(lunes: string) {
  return {
    desde: new Date(`${lunes}T00:00:00${DESFASAJE}`).toISOString(),
    hasta: new Date(`${sumarDias(lunes, 7)}T00:00:00${DESFASAJE}`).toISOString(),
  }
}

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]
const numeroDia = (dia: string) => Number(dia.slice(8, 10))
const mesDe = (dia: string) => MESES[Number(dia.slice(5, 7)) - 1]

/** "Semana del 30 de noviembre al 6 de diciembre", o "Semana del 7 al 13 de diciembre" si es el mismo mes. */
export function etiquetaSemana(lunes: string) {
  const domingo = sumarDias(lunes, 6)
  const desde =
    mesDe(lunes) === mesDe(domingo)
      ? `${numeroDia(lunes)}`
      : `${numeroDia(lunes)} de ${mesDe(lunes)}`
  return `Semana del ${desde} al ${numeroDia(domingo)} de ${mesDe(domingo)}`
}

const UNA_SEMANA = 7 * 24 * 60 * 60 * 1000

export type FuncionACopiar = {
  pelicula: number | string
  fechaHora: string
  idioma: string
  formato: string
  /** Del módulo de entradas: la copia va a la misma sala y con la misma lista de precios */
  sala?: number | string | null
  listaPrecios?: number | string | null
}

const clave = (f: Pick<FuncionACopiar, 'pelicula' | 'fechaHora'>) =>
  `${f.pelicula}|${new Date(f.fechaHora).getTime()}`

/**
 * Las funciones de una semana corridas `semanas` semanas (una, por defecto: de la anterior a la que
 * sigue), sin las que ya existen en la semana de destino (misma película a la misma hora).
 */
export function funcionesACopiar(
  anteriores: FuncionACopiar[],
  existentes: FuncionACopiar[],
  semanas = 1,
) {
  const ya = new Set(existentes.map(clave))
  const nuevas: FuncionACopiar[] = []
  for (const f of anteriores) {
    const copia = {
      ...f,
      fechaHora: new Date(new Date(f.fechaHora).getTime() + semanas * UNA_SEMANA).toISOString(),
    }
    if (ya.has(clave(copia))) continue
    ya.add(clave(copia))
    nuevas.push(copia)
  }
  return nuevas
}

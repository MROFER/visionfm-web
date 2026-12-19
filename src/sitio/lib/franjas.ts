import { aMinutos, type Dia, type ProgramaEnGrilla } from './grilla'

export type ClaveFranja = 'mananas' | 'tardes' | 'noches' | 'madrugadas'

export type Franja = {
  clave: ClaveFranja
  titulo: string
  /** "De 06 a 12" */
  horario: string
  oscura: boolean
  programas: { inicio: string; nombre: string }[]
}

/** Las cuatro franjas del día del sitio original, en horas de Montevideo (boceto del 19/12/2026). */
export const FRANJAS: { clave: ClaveFranja; titulo: string; desde: number; hasta: number; oscura: boolean }[] = [
  { clave: 'mananas', titulo: 'Nuestras mañanas', desde: 6, hasta: 12, oscura: false },
  { clave: 'tardes', titulo: 'Nuestras tardes', desde: 12, hasta: 19, oscura: false },
  { clave: 'noches', titulo: 'Nuestras noches', desde: 19, hasta: 24, oscura: true },
  { clave: 'madrugadas', titulo: 'Nuestras madrugadas', desde: 0, hasta: 6, oscura: true },
]

/** Lo que dura menos que esto (los "Bocaditos" de cinco minutos) no se nombra en la franja. */
const MINIMO_MINUTOS = 10

const dosCifras = (hora: number) => String(hora % 24).padStart(2, '0')

/**
 * Los programas de cada franja en la grilla habitual de un día (por defecto el lunes, que es como la semana),
 * por hora de inicio, sin los microprogramas y sin repetir un programa dentro de la misma franja.
 */
export function franjasDelDia(programas: ProgramaEnGrilla[], dia: Dia = 'lun'): Franja[] {
  const emisiones = programas
    .flatMap((p) =>
      p.horarios
        .filter((h) => h.dias.includes(dia))
        .map((h) => {
          const desde = aMinutos(h.inicio)
          const hasta = h.fin === '00:00' ? 24 * 60 : aMinutos(h.fin)
          return { nombre: p.nombre, inicio: h.inicio, desde, dura: hasta - desde }
        }),
    )
    .filter((e) => e.dura >= MINIMO_MINUTOS)
    .sort((a, b) => a.desde - b.desde)

  return FRANJAS.map(({ clave, titulo, desde, hasta, oscura }) => {
    const vistos = new Set<string>()
    const enFranja = emisiones.filter((e) => {
      if (e.desde < desde * 60 || e.desde >= hasta * 60 || vistos.has(e.nombre)) return false
      vistos.add(e.nombre)
      return true
    })
    return {
      clave,
      titulo,
      horario: `De ${dosCifras(desde)} a ${dosCifras(hasta)}`,
      oscura,
      programas: enFranja.map(({ inicio, nombre }) => ({ inicio, nombre })),
    }
  })
}

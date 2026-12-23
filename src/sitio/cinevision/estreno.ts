import { diaEnMontevideo, sumarDias } from '../publicidad/fechas'

/** Cuántos días lleva la etiqueta "Estreno" una película, contando el del estreno. */
export const DIAS_DE_ESTRENO = 7

export type EstadoEstreno = 'proximo' | 'estreno' | 'cartelera'

/**
 * El estado de una película según su fecha de estreno (22/12/2026), en el día de Montevideo: antes de la
 * fecha es próximo estreno (sale en "Próximos estrenos"), la primera semana es estreno y después queda en
 * cartelera. Sin fecha, en cartelera.
 */
export function estadoEstreno(
  fechaEstreno: string | null | undefined,
  hoy: string = diaEnMontevideo(new Date()),
): EstadoEstreno {
  if (!fechaEstreno) return 'cartelera'
  const dia = diaEnMontevideo(fechaEstreno)
  if (dia > hoy) return 'proximo'
  return hoy < sumarDias(dia, DIAS_DE_ESTRENO) ? 'estreno' : 'cartelera'
}

/** El último día con la etiqueta "Estreno". */
export const ultimoDiaDeEstreno = (fechaEstreno: string) =>
  sumarDias(diaEnMontevideo(fechaEstreno), DIAS_DE_ESTRENO - 1)

/** Más días que estos sin funciones y la película vuelve como reestreno (charla del 22/12/2026). */
export const DIAS_ENTRE_TANDAS = 30

export type FechasDeFunciones = {
  /** El primer día de la última tanda: el que sale como "En cartelera desde". */
  inicioTanda: string
  primera: string
  ultima: string
}

/**
 * De las funciones publicadas de una película salen sus fechas. Funciones seguidas son una tanda; si entre
 * una y la siguiente pasan más de DIAS_ENTRE_TANDAS días, empieza otra. Sin funciones, null.
 */
export function fechasDeFunciones(fechas: string[]): FechasDeFunciones | null {
  if (fechas.length === 0) return null
  const orden = [...fechas].sort((a, b) => Date.parse(a) - Date.parse(b))
  let inicioTanda = orden[0]
  for (let i = 1; i < orden.length; i++) {
    const tope = sumarDias(diaEnMontevideo(orden[i - 1]), DIAS_ENTRE_TANDAS)
    if (diaEnMontevideo(orden[i]) > tope) inicioTanda = orden[i]
  }
  return { inicioTanda, primera: orden[0], ultima: orden[orden.length - 1] }
}

/**
 * La palabra de la etiqueta en la primera semana de la tanda, o null si no lleva. La primera tanda lleva la
 * elegida en el panel; las que vuelven después de una pausa, siempre Reestreno.
 */
export function etiquetaDeEstreno(
  p: {
    fechaEstreno?: string | null
    primeraFuncion?: string | null
    etiquetaEstreno?: string | null
  },
  hoy: string = diaEnMontevideo(new Date()),
): 'Estreno' | 'Reestreno' | null {
  if (!p.fechaEstreno || estadoEstreno(p.fechaEstreno, hoy) !== 'estreno') return null
  if (esTandaNueva(p)) return 'Reestreno'
  if (p.etiquetaEstreno === 'sin') return null
  return p.etiquetaEstreno === 'reestreno' ? 'Reestreno' : 'Estreno'
}

/** Si la tanda de ahora no es la primera. */
export const esTandaNueva = (p: { fechaEstreno?: string | null; primeraFuncion?: string | null }) =>
  Boolean(
    p.fechaEstreno &&
      p.primeraFuncion &&
      diaEnMontevideo(p.primeraFuncion) < diaEnMontevideo(p.fechaEstreno),
  )

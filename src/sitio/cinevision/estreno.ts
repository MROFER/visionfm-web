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

/** La palabra de la etiqueta en la primera semana desde "En cartelera desde", o null si no lleva. */
export function etiquetaDeEstreno(
  p: { fechaEstreno?: string | null; etiquetaEstreno?: string | null },
  hoy: string = diaEnMontevideo(new Date()),
): 'Estreno' | 'Reestreno' | null {
  if (!p.fechaEstreno || estadoEstreno(p.fechaEstreno, hoy) !== 'estreno') return null
  if (p.etiquetaEstreno === 'sin') return null
  return p.etiquetaEstreno === 'reestreno' ? 'Reestreno' : 'Estreno'
}

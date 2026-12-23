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
  return palabraDeEtiqueta(p.etiquetaEstreno)
}

/** La palabra de la etiqueta elegida, o null si es Sin etiqueta (la de por defecto desde el 22/12/2026). */
export const palabraDeEtiqueta = (etiqueta?: string | null): 'Estreno' | 'Reestreno' | null =>
  etiqueta === 'estreno' ? 'Estreno' : etiqueta === 'reestreno' ? 'Reestreno' : null

export type Tramo = { estado: EstadoEstreno; nombre: string; cuando: string }

/**
 * Los tramos de la película para la línea de tiempo del panel: antes de la fecha Próximamente, los 7 días
 * la etiqueta (si tiene) y después En cartelera. `cuando` lleva los días en dd/MM.
 */
export function tramosDelEstreno(fechaEstreno: string, etiqueta?: string | null): Tramo[] {
  const dia = diaEnMontevideo(fechaEstreno)
  const dm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`
  const palabra = palabraDeEtiqueta(etiqueta)
  const tramos: Tramo[] = [
    { estado: 'proximo', nombre: 'Próximamente', cuando: `Hasta el ${dm(sumarDias(dia, -1))}` },
  ]
  if (palabra) {
    tramos.push(
      {
        estado: 'estreno',
        nombre: palabra,
        cuando: `Del ${dm(dia)} al ${dm(sumarDias(dia, DIAS_DE_ESTRENO - 1))}`,
      },
      {
        estado: 'cartelera',
        nombre: 'En cartelera',
        cuando: `Desde el ${dm(sumarDias(dia, DIAS_DE_ESTRENO))}`,
      },
    )
  } else {
    tramos.push({ estado: 'cartelera', nombre: 'En cartelera', cuando: `Desde el ${dm(dia)}` })
  }
  return tramos
}

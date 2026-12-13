'use client'

import { CintaConMas } from '../ui/CintaConMas'
import { FILA_CON_POZO, PALABRA_EN_POZO, Pozo } from '../ui/Pozo'

/**
 * Pestañas de los días de función ("Todos", "Vie 09"…), con la línea de acento en la elegida. En el
 * celular no entran todas: van en la cinta con el "+" que late, como las demás del sitio (29/11/2026).
 */
export function PestanasDias({
  opciones,
  elegida,
  onElegir,
  controla,
  repartidas = false,
}: {
  opciones: { valor: string; etiqueta: string }[]
  elegida: string
  onElegir: (valor: string) => void
  /** id del panel que cambia. */
  controla: string
  /** Repartidas a lo ancho en web (la columna de Funciones). */
  repartidas?: boolean
}) {
  // Con pocos días, repartirlas las manda a las dos puntas: van una al lado de la otra, como en el
  // celular (8/11/2026)
  const aLoAncho = repartidas && opciones.length >= 5
  return (
    <CintaConMas
      etiqueta="Días de función"
      etiquetaMas="Ver más días"
      rol="tablist"
      claseNav={`flex gap-[18px] overflow-x-auto ${FILA_CON_POZO} ${
        aLoAncho ? 'md:gap-x-7 lg:justify-between lg:gap-x-3' : 'md:gap-x-7'
      }`}
    >
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="tab"
          id={`${controla}-${o.valor}`}
          aria-selected={o.valor === elegida}
          aria-controls={controla}
          onClick={() => onElegir(o.valor)}
          className={`relative flex min-h-11 shrink-0 cursor-pointer items-center text-[13px] tracking-[0.08em] uppercase hover:text-acento md:min-h-12 md:text-sm ${aLoAncho ? 'lg:text-[13px] lg:tracking-[0.06em]' : ''} ${
            o.valor === elegida ? 'font-extrabold' : 'font-semibold'
          }`}
        >
          <span className={o.valor === elegida ? PALABRA_EN_POZO : undefined}>{o.etiqueta}</span>
          {o.valor === elegida && <Pozo />}
        </button>
      ))}
    </CintaConMas>
  )
}

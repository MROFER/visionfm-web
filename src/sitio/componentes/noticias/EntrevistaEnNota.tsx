import type { TarjetaEntrevista } from '../../datos/formas'
import { EntrevistaEnFila } from '../radio/EntrevistaEnFila'

/**
 * La entrevista de la radio dentro de una nota, arriba del texto o donde la pongan en el texto: la misma fila
 * de Entrevistas, con «Escuchá la entrevista» arriba (boceto del 17/12/2026; antes el bloque oscuro de la
 * destacada vieja). Suena en el reproductor del sitio, así que sigue sonando si la persona pasa a otra página,
 * y mientras suena lleva el fondo crema y las barritas, como en Entrevistas.
 *
 * Los enlaces del texto de la nota van en naranja y seminegrita: acá se vuelve al color y el peso de la fila.
 */
export function EntrevistaEnNota({ entrevista }: { entrevista: TarjetaEntrevista }) {
  return (
    <aside
      aria-label="Entrevista de la nota"
      className="flex flex-col gap-2 text-base leading-normal [&_a]:font-normal [&_a]:text-tinta [&_a:hover]:text-tinta"
    >
      <span className="text-[11px] leading-[1.3] font-extrabold tracking-[0.12em] text-acento uppercase">
        Escuchá la entrevista
      </span>
      <EntrevistaEnFila entrevista={entrevista} />
    </aside>
  )
}

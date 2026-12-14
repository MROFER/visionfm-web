'use client'

import { useRadio } from './Radio'

/**
 * El cuadrito naranja de "Al aire". Mientras la radio suena en la página se vuelve tres barritas que se
 * mueven, y al pausar vuelve a ser el cuadrito (estilos.css, .indicador-al-aire). El tamaño va en
 * `className`. Con `siempre`, las barritas se mueven aunque la radio no suene en la página (el programa al
 * aire de Programación, 14/12/2026).
 */
export function IndicadorAlAire({
  className,
  siempre = false,
}: {
  className: string
  siempre?: boolean
}) {
  const { sonando, cargando, reconectando } = useRadio()
  return (
    <span
      aria-hidden
      data-sonando={siempre || (sonando && !cargando && !reconectando) || undefined}
      className={`indicador-al-aire ${className}`}
    >
      <span />
      <span />
      <span />
    </span>
  )
}

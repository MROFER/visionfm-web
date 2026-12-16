'use client'

import { useRadio } from '../reproductor/Radio'

/**
 * Marca la fila de la entrevista cargada en el reproductor (opción «Esquina crema», 16/12/2026; antes un borde
 * de acento): la fila entera queda con el fondo crema, sin borde, y en la esquina de arriba a la derecha van las
 * barritas de «Al aire», que se mueven mientras suena. En pausa o al terminar se van, sin el cuadrito de «Al
 * aire» (16/12/2026); el fondo crema queda mientras siga en el reproductor. Sin texto.
 *
 * Son dos capas en la misma celda de la tarjeta: el fondo, debajo del enlace (la tarjeta lleva `isolate`), y
 * encima un borde del mismo crema que tapa la línea gris, con las barritas. `data-fila-sonando` le avisa a la
 * tarjeta que no se levante al pasar el mouse.
 */
export function MarcaSonando({ id }: { id: number }) {
  const { entrevista } = useRadio()
  if (entrevista?.id !== id) return null
  const suena = (entrevista.sonando && !entrevista.cargando) || undefined
  return (
    <>
      <div aria-hidden className="col-start-1 row-start-1 -z-10 rounded-[6px] bg-suave" />
      <div
        aria-hidden
        data-fila-sonando
        className="pointer-events-none relative col-start-1 row-start-1 rounded-[6px] border border-suave"
      >
        {/* La esquina va en un span aparte: .indicador-al-aire (estilos.css, fuera de las capas) es relative y
            le ganaría a `absolute` */}
        <span
          className={`absolute top-1.5 right-1.5 flex transition-opacity duration-200 ${suena ? '' : 'opacity-0'}`}
        >
          <span data-sonando={suena} className="indicador-al-aire size-2.5">
            <span />
            <span />
            <span />
          </span>
        </span>
      </div>
    </>
  )
}

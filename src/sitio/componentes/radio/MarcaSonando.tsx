'use client'

import { useRadio } from '../reproductor/Radio'

/**
 * Marca la fila de la entrevista cargada en el reproductor (13/12/2026): borde de acento y la etiqueta
 * "Sonando" o "En pausa" arriba a la derecha. Va encima de la tarjeta, sin tapar los toques.
 */
export function MarcaSonando({ id }: { id: number }) {
  const { entrevista } = useRadio()
  if (entrevista?.id !== id) return null
  return (
    <div className="pointer-events-none relative col-start-1 row-start-1 rounded-[6px] border-2 border-acento">
      <span className="absolute -top-2.5 right-3 flex items-center gap-1.5 bg-acento px-2 py-0.5 text-[10px] font-extrabold tracking-[0.1em] text-blanco uppercase">
        <span
          aria-hidden
          className={`size-1.5 bg-blanco ${entrevista.sonando ? 'animate-pulse' : 'opacity-60'}`}
        />
        {entrevista.sonando ? 'Sonando' : 'En pausa'}
      </span>
    </div>
  )
}

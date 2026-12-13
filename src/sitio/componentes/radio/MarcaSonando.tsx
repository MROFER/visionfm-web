'use client'

import { useRadio } from '../reproductor/Radio'

/** Marca la fila de la entrevista cargada en el reproductor con un borde de acento (13/12/2026). */
export function MarcaSonando({ id }: { id: number }) {
  const { entrevista } = useRadio()
  if (entrevista?.id !== id) return null
  return (
    <div
      aria-hidden
      className="pointer-events-none col-start-1 row-start-1 rounded-[6px] border-2 border-acento"
    />
  )
}

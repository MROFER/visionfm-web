'use client'

import { useSyncExternalStore } from 'react'

/**
 * Cuál sale destacada ahora en el sitio, para que la lista siempre marque una estrella (22/12/2026): la
 * franja de arriba lo sabe y las estrellas de cada fila lo leen. En Automática es la última publicada.
 */
const sale = new Map<string, string | null>()
const avisar = new Set<() => void>()

export function anotarLaQueSale(coleccion: string, id: number | string | null) {
  const valor = id == null ? null : String(id)
  if (sale.get(coleccion) === valor) return
  sale.set(coleccion, valor)
  avisar.forEach((f) => f())
}

export function useLaQueSale(coleccion: string) {
  return useSyncExternalStore(
    (f) => {
      avisar.add(f)
      return () => avisar.delete(f)
    },
    () => sale.get(coleccion) ?? null,
    () => null,
  )
}

'use client'

import { useEffect, useRef } from 'react'

import { useRadio } from '../reproductor/Radio'

/**
 * Envuelve un reproductor grande de una entrevista (la destacada, el encabezado de su página) y avisa a la
 * radio cuándo está a la vista. Si es el de la entrevista que suena, la barra de abajo se corre mientras
 * se vea, así no hay dos reproductores de lo mismo en pantalla (14/12/2026).
 */
export function ZonaReproductorGrande({
  id,
  className,
  children,
}: {
  id: number
  className?: string
  children: React.ReactNode
}) {
  const { avisarGrande } = useRadio()
  const zona = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = zona.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    let aVista = false
    const observador = new IntersectionObserver(
      ([entrada]) => {
        // Cuenta como a la vista si se ve al menos un tercio: con una puntita no alcanza para manejarlo
        const ahora = entrada.isIntersecting && entrada.intersectionRatio >= 0.33
        if (ahora === aVista) return
        aVista = ahora
        avisarGrande(id, ahora)
      },
      { threshold: [0, 0.33, 0.66, 1] },
    )
    observador.observe(el)
    return () => {
      observador.disconnect()
      if (aVista) avisarGrande(id, false)
    }
  }, [id, avisarGrande])
  return (
    <div ref={zona} className={className}>
      {children}
    </div>
  )
}

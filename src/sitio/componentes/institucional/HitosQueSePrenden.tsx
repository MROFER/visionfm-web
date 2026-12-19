'use client'

import { useEffect, useRef } from 'react'

/**
 * En el celular y en tablet, los hitos de la línea de tiempo se van prendiendo a medida que se baja (19/12/2026):
 * el punto y el año se apagan hasta que el hito llega a la parte de arriba de la pantalla. Sin JavaScript, o con
 * "reducir movimiento", quedan todos prendidos.
 */
export function HitosQueSePrenden({
  className,
  children,
}: {
  className: string
  children: React.ReactNode
}) {
  const lista = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const ol = lista.current
    if (!ol || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const hitos = [...ol.children] as HTMLElement[]
    // Se prende al pasar el 60 % de la pantalla, y queda prendido
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting && e.boundingClientRect.top > 0) continue
          ;(e.target as HTMLElement).removeAttribute('data-apagado')
          observador.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -40% 0px' },
    )
    for (const h of hitos) {
      // Los que ya están arriba de esa línea arrancan prendidos
      if (h.getBoundingClientRect().top > window.innerHeight * 0.6) {
        h.setAttribute('data-apagado', '')
        observador.observe(h)
      }
    }
    return () => observador.disconnect()
  }, [])
  return (
    <ol ref={lista} className={className}>
      {children}
    </ol>
  )
}

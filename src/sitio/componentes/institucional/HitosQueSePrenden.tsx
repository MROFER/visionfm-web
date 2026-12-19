'use client'

import { useEffect, useRef } from 'react'

/**
 * En el celular y en tablet, la línea de tiempo se va encendiendo a medida que se baja (19/12/2026). En el
 * celular, una línea naranja baja sobre la gris siguiendo el dedo, y cada punto se prende cuando la línea lo
 * alcanza; si se sube, vuelve. Así el movimiento va de un hito al otro sin saltos, aunque se baje rápido. En
 * tablet no hay línea vertical y solo se prenden los puntos. Sin JavaScript, o con "reducir movimiento", todo
 * queda prendido. La línea solo anima el transform.
 */
export function HitosQueSePrenden({
  className,
  children,
}: {
  className: string
  children: React.ReactNode
}) {
  const lista = useRef<HTMLOListElement>(null)
  const linea = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const ol = lista.current
    const trazo = linea.current
    if (!ol || !trazo || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const escritorio = matchMedia('(min-width: 1024px)')
    const hitos = [...ol.children] as HTMLElement[]
    let cuadro = 0
    const medir = () => {
      cuadro = 0
      if (escritorio.matches) {
        for (const h of hitos) h.removeAttribute('data-apagado')
        return
      }
      // El punto de lectura: el 60 % de la pantalla
      const lectura = window.innerHeight * 0.6
      const arriba = ol.getBoundingClientRect().top
      // El centro de cada punto, medido desde arriba de la lista
      const centros = hitos.map((h) => h.getBoundingClientRect().top - arriba + 11)
      const primero = centros[0] ?? 0
      const largo = (centros.at(-1) ?? 0) - primero
      trazo.style.top = `${primero}px`
      trazo.style.height = `${largo}px`
      const avance = Math.min(Math.max(lectura - arriba - primero, 0), largo)
      trazo.style.transform = `scaleY(${largo ? avance / largo : 1})`
      hitos.forEach((h, i) =>
        h.toggleAttribute('data-apagado', (centros[i] ?? 0) - primero > avance + 0.5),
      )
    }
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [])
  return (
    <>
      {/* Línea naranja que baja con el dedo, solo en el celular. Sin JavaScript queda completa */}
      <span
        ref={linea}
        aria-hidden
        className="absolute left-[8px] z-[1] w-0.5 origin-top rounded-full bg-acento md:hidden"
      />
      <ol ref={lista} className={className}>
        {children}
      </ol>
    </>
  )
}

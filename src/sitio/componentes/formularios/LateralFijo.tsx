'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * La columna lateral de los formularios, que en tablet y web queda quieta al bajar. Se para debajo del
 * encabezado, que también queda fijo arriba (antes se paraba a 24 px del borde y el encabezado la tapaba por la
 * mitad, 19/12/2026). Si es más alta que lo que queda de pantalla, baja con la página hasta mostrar su final.
 */
export function LateralFijo({ children }: { children: React.ReactNode }) {
  const caja = useRef<HTMLDivElement>(null)
  const [arriba, setArriba] = useState<number | null>(null)
  useEffect(() => {
    const el = caja.current
    const encabezado = document.getElementById('contenido')?.previousElementSibling
    if (!el) return
    const medir = () => {
      const alto = encabezado instanceof HTMLElement ? encabezado.offsetHeight : 0
      const aire = 24
      setArriba(Math.min(alto + aire, window.innerHeight - el.offsetHeight - aire))
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    if (encabezado) observador.observe(encabezado)
    window.addEventListener('resize', medir)
    return () => {
      observador.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [])
  return (
    <div
      ref={caja}
      className="flex flex-col gap-4 md:sticky md:top-[calc(7rem+24px)]"
      style={arriba === null ? undefined : { top: arriba }}
    >
      {children}
    </div>
  )
}

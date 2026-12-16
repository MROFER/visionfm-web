'use client'

import { useEffect, useState } from 'react'
import { preconnect } from 'react-dom'

import { IconoCargando } from '@/sitio/componentes/ui/iconos'

/** Los servidores de los que el mapa de Google baja su página, sus scripts, las teselas y las letras. */
const ORIGENES_MAPA = [
  'https://www.google.com',
  'https://maps.gstatic.com',
  'https://maps.googleapis.com',
  'https://fonts.gstatic.com',
]

/**
 * El mapa de Google con la dirección del cine (Cinevisión → Cómo llegar). Se puede mover y agrandar.
 *
 * Antes cargaba recién al acercarse a la pantalla, y el mapa de Google tarda un par de segundos en armarse:
 * quien bajaba rápido veía el recuadro vacío. Ahora:
 * - las conexiones con Google se abren apenas carga la página, así el mapa no espera ese saludo;
 * - cuando la página termina de cargar y el navegador queda libre, el mapa empieza a cargar solo, sin
 *   pelearle la conexión a la cartelera ni a los afiches. Al llegar abajo ya está listo;
 * - mientras tanto, detrás del mapa se ve "Cargando mapa…" con la dirección, en vez de un gris vacío.
 * Sin JavaScript queda como antes: el navegador lo carga al acercarse.
 */
export function MapaCine({ direccion }: { direccion: string }) {
  ORIGENES_MAPA.forEach((origen) => preconnect(origen))
  const [ya, setYa] = useState(false)

  useEffect(() => {
    let cancelado = false
    let idle: number | undefined
    let espera: ReturnType<typeof setTimeout> | undefined
    const empezar = () => {
      if (cancelado) return
      if ('requestIdleCallback' in window)
        idle = window.requestIdleCallback(() => setYa(true), { timeout: 2000 })
      else espera = setTimeout(() => setYa(true), 300)
    }
    if (document.readyState === 'complete') empezar()
    else window.addEventListener('load', empezar, { once: true })
    return () => {
      cancelado = true
      window.removeEventListener('load', empezar)
      if (idle !== undefined) window.cancelIdleCallback(idle)
      if (espera !== undefined) clearTimeout(espera)
    }
  }, [])

  return (
    <div className="relative h-[220px] w-full overflow-hidden bg-sin-foto md:h-[320px]">
      <div
        aria-hidden
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-meta"
      >
        <IconoCargando tamano={20} />
        <span className="text-xs font-medium md:text-sm">Cargando mapa…</span>
      </div>
      <iframe
        title={`Mapa: ${direccion}`}
        src={`https://www.google.com/maps?q=${encodeURIComponent(direccion)}&output=embed`}
        loading={ya ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer-when-downgrade"
        className="relative block h-full w-full border-0"
      />
    </div>
  )
}

'use client'

import { useState, useSyncExternalStore } from 'react'

import { IconoCargando } from '@/sitio/componentes/ui/iconos'

const sinCambios = () => () => {}

/**
 * El mapa de Google con la dirección del cine (Cinevisión → Cómo llegar). Se puede mover y agrandar.
 *
 * Sigue cargando recién cuando la persona baja cerca (loading="lazy"), para no sumarle a la página el peso
 * del mapa de Google. Para que la espera no se note (15/12/2026), mientras el mapa se arma se ve una foto
 * fija del mapa (`imagen`: la «Imagen del mapa» del panel, Cinevisión → Cómo llegar) y, cuando el mapa
 * terminó de cargar, aparece encima con un fundido. Sin foto en el panel, se ve «Cargando mapa…».
 *
 * El iframe se pone recién en el navegador, así su aviso de «cargado» nunca se pierde antes de que la
 * página despierte. Sin JavaScript va el mapa de siempre.
 */
export function MapaCine({ direccion, imagen }: { direccion: string; imagen?: React.ReactNode }) {
  // Falso en el servidor y al hidratar; verdadero después, ya con JavaScript
  const montado = useSyncExternalStore(
    sinCambios,
    () => true,
    () => false,
  )
  const [listo, setListo] = useState(false)

  const src = `https://www.google.com/maps?q=${encodeURIComponent(direccion)}&output=embed`
  const titulo = `Mapa: ${direccion}`

  return (
    <div className="relative h-[220px] w-full overflow-hidden bg-sin-foto md:h-[320px]">
      <div aria-hidden className="absolute inset-0">
        {imagen ?? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-meta">
            <IconoCargando tamano={20} />
            <span className="text-xs font-medium md:text-sm">Cargando mapa…</span>
          </div>
        )}
      </div>
      {montado ? (
        <iframe
          title={titulo}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setListo(true)}
          className={`relative block h-full w-full border-0 transition-opacity duration-300 motion-reduce:transition-none ${
            listo ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <noscript>
          <iframe
            title={titulo}
            src={src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="relative block h-full w-full border-0"
          />
        </noscript>
      )}
    </div>
  )
}

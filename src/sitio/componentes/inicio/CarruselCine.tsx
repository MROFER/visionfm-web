'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'

import type { TarjetaPelicula } from '../../datos/formas'
import { calificacion, duracionPelicula } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { IconoChevron } from '../ui/iconos'

// El afiche se va haciendo transparente arriba y abajo hasta fundirse con el fondo de la banda
const fundido =
  '[mask-image:linear-gradient(to_bottom,transparent_0%,#000_22%,#000_70%,transparent_100%)]'

/**
 * El cine en el celular: una película por vez, en cuadrado y de borde a borde, sin líneas alrededor. El afiche
 * se funde con el fondo oscuro arriba y abajo, y un velo del color del fondo le da contraste al texto. Toda la
 * tarjeta lleva a la película (boceto del 9/12/2026). Se pasa deslizando o con la flecha, que al final vuelve a
 * la primera.
 */
export function CarruselCine({ peliculas }: { peliculas: TarjetaPelicula[] }) {
  const cinta = useRef<HTMLDivElement>(null)
  const [actual, setActual] = useState(0)
  const varias = peliculas.length > 1

  const alDeslizar = () => {
    const el = cinta.current
    if (el) setActual(Math.round(el.scrollLeft / (el.clientWidth || 1)))
  }
  const siguiente = () => {
    const el = cinta.current
    if (!el) return
    const proxima = (actual + 1) % peliculas.length
    el.scrollTo({ left: proxima * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="relative -mx-4">
      <div
        ref={cinta}
        onScroll={alDeslizar}
        role="region"
        aria-label="Películas en cartelera"
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {peliculas.map((p) => (
          <Link
            key={p.id}
            href={`/cinevision/${p.slug}`}
            className="group relative block aspect-square w-full shrink-0 snap-start overflow-hidden text-blanco no-underline [-webkit-tap-highlight-color:transparent]"
          >
            <Foto
              imagen={p.afiche}
              sizes="100vw"
              className={`absolute inset-0 h-full w-full object-[center_20%] transition-opacity duration-150 group-active:opacity-85 ${fundido}`}
              textoSinFoto="Afiche"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-[24%] bg-gradient-to-b from-negativo to-transparent"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[70%] bg-[linear-gradient(to_top,var(--color-negativo)_0%,rgb(28_29_33/0.85)_35%,transparent_100%)]"
            />
            <span className="absolute inset-x-4 bottom-[34px] flex flex-col items-start">
              <span className="inline-block bg-acento px-[7px] py-1 text-[10px] font-extrabold tracking-[0.1em] uppercase">
                {p.esEstreno ? 'Estreno' : 'En cartelera'}
              </span>
              <h3 className="m-0 mt-2 font-titulos text-[28px] leading-[1.05] font-extrabold tracking-[-0.015em] group-hover:text-acento-hover group-active:text-acento">
                {p.titulo}
              </h3>
              <span className="mt-1 text-xs text-[#e4e5e9]">
                {p.genero} · {duracionPelicula(p.duracion)} · {calificacion(p.calificacion)}
              </span>
            </span>
          </Link>
        ))}
      </div>
      {varias && (
        <>
          <button
            type="button"
            onClick={siguiente}
            aria-label="Siguiente película"
            className="absolute top-1/2 right-2.5 flex size-[38px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-oscuro-borde bg-negativo/80 text-blanco hover:bg-negativo"
          >
            <IconoChevron />
          </button>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-center gap-[5px]">
            {peliculas.map((p, i) => (
              <span
                key={p.id}
                className={i === actual ? 'h-[5px] w-5 rounded-full bg-acento' : 'size-[7px] rounded-full bg-blanco/40'}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

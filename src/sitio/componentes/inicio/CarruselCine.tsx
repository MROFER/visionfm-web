'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'

import type { TarjetaPelicula } from '../../datos/formas'
import { calificacion, duracionPelicula } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { IconoCalendarioFino, IconoChevron, IconoPlay } from '../ui/iconos'

const boton =
  'flex min-h-10 items-center justify-center gap-2 rounded-[6px] text-[12px] font-extrabold tracking-[0.1em] text-blanco uppercase no-underline'

/**
 * Cinevisión en el celular (boceto del Inicio, 8/12/2026): una película por vez, en cuadrado, con
 * "Ver funciones" y "Ver tráiler". Se pasa deslizando o con la flecha, que al final vuelve a la primera.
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
    <div className="relative">
      <div
        ref={cinta}
        onScroll={alDeslizar}
        role="region"
        aria-label="Películas en cartelera"
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {peliculas.map((p) => (
          <article
            key={p.id}
            className="relative aspect-square w-full shrink-0 snap-start overflow-hidden border border-oscuro-borde bg-oscuro-caja"
          >
            <Foto
              imagen={p.afiche}
              sizes="100vw"
              className="absolute inset-0 h-full w-full object-[center_20%]"
              textoSinFoto="Afiche"
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[rgba(10,10,14,0.92)] to-transparent"
            />
            <div className="absolute inset-x-4 bottom-[34px] text-blanco">
              <span className="inline-block bg-acento px-[7px] py-1 text-[10px] font-extrabold tracking-[0.1em] uppercase">
                {p.esEstreno ? 'Estreno' : 'En cartelera'}
              </span>
              <h3 className="m-0 mt-2 font-titulos text-[28px] leading-[1.05] font-extrabold tracking-[-0.015em]">
                <Link href={`/cinevision/${p.slug}`} className="no-underline">
                  {p.titulo}
                </Link>
              </h3>
              <p className="m-0 mt-1 text-xs text-[#e4e5e9]">
                {p.genero} · {duracionPelicula(p.duracion)} · {calificacion(p.calificacion)}
              </p>
              <div className="mt-3 flex w-[196px] flex-col gap-1.5">
                <Link href={`/cinevision/${p.slug}#funciones`} className={`${boton} bg-acento hover:bg-acento-hover`}>
                  <IconoCalendarioFino tamano={16} />
                  Ver funciones
                </Link>
                <Link
                  href={`/cinevision/${p.slug}#trailer`}
                  className={`${boton} border-[1.5px] border-blanco bg-negativo/75 hover:bg-negativo`}
                >
                  <IconoPlay tamano={14} />
                  Ver tráiler
                </Link>
              </div>
            </div>
          </article>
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

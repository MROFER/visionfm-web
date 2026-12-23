'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import type { TarjetaPelicula } from '../../datos/formas'
import { calificacion, duracionPelicula } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { IconoChevron, IconoFlecha } from '../ui/iconos'
import { fundido } from './CarruselCine'

/**
 * El cine del Inicio en web: los afiches de a cuatro, con la misma tarjeta del celular (el afiche se funde con
 * el fondo y el texto va encima), y al final el recuadro para ver la cartelera y comprar entradas. Con más de
 * tres películas aparece la flecha, que pasa de a una y al final vuelve a la primera (opción B del boceto del
 * 10/12/2026).
 */
export function CarruselAfiches({ peliculas }: { peliculas: TarjetaPelicula[] }) {
  const cinta = useRef<HTMLDivElement>(null)
  const [hayMas, setHayMas] = useState(false)

  useEffect(() => {
    const el = cinta.current
    if (!el) return
    const medir = () => setHayMas(el.scrollWidth > el.clientWidth + 1)
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [peliculas.length])

  const siguiente = () => {
    const el = cinta.current
    const tarjeta = el?.firstElementChild as HTMLElement | null
    if (!el || !tarjeta) return
    const alFinal = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
    el.scrollTo({
      left: alFinal ? 0 : el.scrollLeft + tarjeta.offsetWidth + 24,
      behavior: 'smooth',
    })
  }

  return (
    <div className="relative">
      <div
        ref={cinta}
        role="region"
        aria-label="Películas en cartelera"
        className="-mx-3 -my-4 flex snap-x snap-mandatory scroll-px-3 gap-6 overflow-x-auto px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {peliculas.map((p) => (
          <Link
            key={p.id}
            href={`/cinevision/${p.slug}`}
            className="group relative block aspect-[2/3] w-[calc((100%-72px)/4)] shrink-0 snap-start overflow-hidden text-blanco no-underline"
          >
            <Foto
              imagen={p.afiche}
              sizes="300px"
              className={`absolute inset-0 h-full w-full transition-opacity duration-150 group-hover:opacity-85 ${fundido}`}
              textoSinFoto="Afiche"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[60%] bg-[linear-gradient(to_top,var(--color-negativo)_0%,rgb(28_29_33/0.85)_35%,transparent_100%)]"
            />
            <span className="absolute inset-x-4 bottom-5 flex flex-col items-start">
              <span className="inline-block bg-acento px-2 py-1 text-[12px] font-extrabold tracking-[0.1em] uppercase">
                {p.etiquetaEstreno ?? 'En cartelera'}
              </span>
              <h3 className="m-0 mt-2.5 font-titulos text-[26px] leading-[1.05] font-extrabold tracking-[-0.015em]">
                {p.titulo}
              </h3>
              <span className="mt-1.5 text-[14px] text-[#e4e5e9]">
                {p.genero} · {duracionPelicula(p.duracion)} · {calificacion(p.calificacion)}
              </span>
            </span>
          </Link>
        ))}
        {/* Recuadro de la cartelera: el texto arriba, la butaca entera en el medio fundida con el fondo (que toma
            el azul oscuro de la foto) y el botón abajo, a todo el ancho (boceto del 10/12/2026). Todo el recuadro
            lleva a la cartelera: al pasar por encima se agranda y el botón se oscurece (11/12/2026) */}
        <Link
          href="/cinevision"
          className="group flex aspect-[2/3] w-[calc((100%-72px)/4)] shrink-0 snap-start flex-col overflow-hidden rounded-[4px] border border-oscuro-borde text-blanco no-underline transition-[transform,box-shadow] duration-300 ease-out hover:scale-[1.04] hover:shadow-[0_18px_40px_rgb(0_0_0/0.45)] active:scale-[1.01] active:duration-100 bg-[linear-gradient(to_bottom,rgb(26_34_52),rgb(20_22_30))]"
        >
          <span className="relative z-10 block px-[22px] pt-[26px] font-titulos text-[22px] leading-[1.3] font-bold">
            Consultá todas las películas, horarios y comprá tus entradas desde acá
          </span>
          <span className="flex min-h-0 flex-1 items-end">
            {/* eslint-disable-next-line @next/next/no-img-element -- imagen fija y de adorno, ya en WebP */}
            <img
              src="/inicio/cartelera-fondo.webp"
              alt=""
              aria-hidden
              loading="lazy"
              decoding="async"
              className="aspect-[470/419] w-full object-cover object-right"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, #000 12%), linear-gradient(to bottom, transparent 0%, #000 18%)',
                maskComposite: 'intersect',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, #000 12%), linear-gradient(to bottom, transparent 0%, #000 18%)',
                WebkitMaskComposite: 'source-in',
              }}
            />
          </span>
          <span className="block px-[22px] pb-[22px]">
            <span className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-acento text-[13px] font-extrabold tracking-[0.1em] text-blanco uppercase group-hover:bg-acento-hover">
              Ver cartelera
              <IconoFlecha />
            </span>
          </span>
        </Link>
      </div>
      {hayMas && (
        <button
          type="button"
          onClick={siguiente}
          aria-label="Siguiente película"
          className="absolute top-1/2 -right-[22px] flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-oscuro-borde bg-negativo text-blanco hover:bg-oscuro-caja"
        >
          <IconoChevron />
        </button>
      )}
    </div>
  )
}

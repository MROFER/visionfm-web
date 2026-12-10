'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'

import type { TarjetaPelicula } from '../../datos/formas'
import { diasDeFunciones } from '../../lib/fecha'
import { calificacion, duracionPelicula } from '../../lib/formato'
import { Foto } from '../ui/Foto'
import { IconoChevron } from '../ui/iconos'

// El afiche se va haciendo transparente arriba y abajo hasta fundirse con el fondo de la banda
const fundido =
  '[mask-image:linear-gradient(to_bottom,transparent_0%,#000_10%,#000_70%,transparent_100%)]'

/**
 * El cine en el celular: una película por vez, en cuadrado y de borde a borde, sin líneas alrededor. El afiche
 * se funde con el fondo oscuro arriba y abajo, y un velo del color del fondo le da contraste al texto. Toda la
 * tarjeta lleva a la película (boceto del 9/12/2026). Se pasa deslizando o con la flecha, que al final vuelve a
 * la primera.
 *
 * En tablet, la tarjeta es apaisada (460 px de alto): el afiche a la izquierda y a la derecha la etiqueta, el
 * título, los datos, la sinopsis y los días de función, sobre el mismo afiche desenfocado y oscurecido de fondo
 * (opción C del boceto del 10/12/2026).
 */
export function CarruselCine({
  peliculas,
}: {
  peliculas: (TarjetaPelicula & { funciones?: { fechaHora: string }[] })[]
}) {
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
    <div className="relative -mx-4 md:-mx-6">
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
            className="group relative block aspect-square w-full shrink-0 snap-start overflow-hidden text-blanco no-underline [-webkit-tap-highlight-color:transparent] md:aspect-auto md:h-[460px]"
          >
            <Foto
              imagen={p.afiche}
              sizes="(min-width: 768px) 260px, 100vw"
              className={`absolute inset-0 h-full w-full object-[center_10%] transition-opacity duration-150 group-active:opacity-85 md:hidden ${fundido}`}
              textoSinFoto="Afiche"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-negativo/60 to-transparent md:hidden"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[70%] bg-[linear-gradient(to_top,var(--color-negativo)_0%,rgb(28_29_33/0.85)_35%,transparent_100%)] md:hidden"
            />
            <span className="absolute inset-x-4 bottom-[34px] flex flex-col items-start md:hidden">
              <span className="inline-block bg-acento px-[7px] py-1 text-[10px] font-extrabold tracking-[0.1em] uppercase">
                {p.esEstreno ? 'Estreno' : 'En cartelera'}
              </span>
              <h3 className="m-0 mt-2 font-titulos text-[28px] leading-[1.05] font-extrabold tracking-[-0.015em]">
                {p.titulo}
              </h3>
              <span className="mt-1 text-xs text-[#e4e5e9]">
                {p.genero} · {duracionPelicula(p.duracion)} · {calificacion(p.calificacion)}
              </span>
            </span>
            <TarjetaTablet pelicula={p} />
          </Link>
        ))}
      </div>
      {varias && (
        <>
          <button
            type="button"
            onClick={siguiente}
            aria-label="Siguiente película"
            className="absolute top-1/2 right-2.5 flex size-[38px] md:size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-oscuro-borde bg-negativo/80 text-blanco hover:bg-negativo"
          >
            <IconoChevron />
          </button>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex md:bottom-4 items-center justify-center gap-[5px]">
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

const TarjetaTablet = ({
  pelicula: p,
}: {
  pelicula: TarjetaPelicula & { funciones?: { fechaHora: string }[] }
}) => {
  const dias = p.funciones?.length ? diasDeFunciones(p.funciones.map((f) => f.fechaHora)) : ''
  return (
    <span className="absolute inset-0 hidden md:block">
      <Foto
        imagen={p.afiche}
        sizes="260px"
        className="absolute inset-0 h-full w-full scale-[1.2] object-[center_15%] blur-[28px] brightness-[0.55]"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_right,rgb(28_29_33/0.2),rgb(28_29_33/0.85)_55%),linear-gradient(to_top,var(--color-negativo),transparent_30%),linear-gradient(to_bottom,var(--color-negativo),transparent_18%)]"
      />
      <span className="absolute inset-0 flex items-center gap-7 pr-[72px] pl-6">
        <Foto
          imagen={p.afiche}
          sizes="260px"
          className="h-[390px] w-[260px] shrink-0 rounded-[2px] shadow-[0_18px_40px_rgb(0_0_0/0.45)] transition-opacity duration-150 group-active:opacity-85"
          textoSinFoto="Afiche"
        />
        <span className="flex min-w-0 flex-col items-start gap-2.5">
          <span className="inline-block bg-acento px-2 py-1 text-[12px] font-extrabold tracking-[0.1em] uppercase">
            {p.esEstreno ? 'Estreno' : 'En cartelera'}
          </span>
          <h3 className="m-0 mt-1 font-titulos text-[40px] leading-[1.05] font-extrabold tracking-[-0.015em] group-hover:text-vivo-claro">
            {p.titulo}
          </h3>
          <span className="text-[15px] text-[#e4e5e9]">
            {p.genero} · {duracionPelicula(p.duracion)} · {calificacion(p.calificacion)}
          </span>
          {p.sinopsis && (
            <span className="mt-1 line-clamp-4 text-[17px] leading-normal text-oscuro-1">{p.sinopsis}</span>
          )}
          {dias && <span className="text-[14px] font-extrabold text-vivo-claro">Funciones {dias}</span>}
        </span>
      </span>
    </span>
  )
}

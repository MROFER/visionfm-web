import Link from 'next/link'

import type { TarjetaPelicula } from '../../datos/formas'
import { IconoFlecha } from '../ui/iconos'
import { CarruselAfiches } from './CarruselAfiches'
import { CarruselCine } from './CarruselCine'
import { ordenDelInicio } from '../../cinevision/ordenDelInicio'

type PeliculaEnCartelera = TarjetaPelicula & { funciones: { fechaHora: string }[] }

/**
 * Banda oscura de Cinevisión en el Inicio. En el celular y en tablet, una película por vez (CarruselCine) y el
 * recuadro de la cartelera abajo; en web, los afiches de a cuatro con el recuadro al final (CarruselAfiches).
 */
export function CinevisionInicio({
  cartelera,
  destacadas,
}: {
  cartelera: PeliculaEnCartelera[]
  destacadas: number[]
}) {
  // Primero las elegidas en Películas, en su orden; después las demás por la próxima función (23/12/2026)
  const peliculas = ordenDelInicio(
    cartelera.map((p) => p.id),
    destacadas,
  ).map((id) => cartelera.find((p) => p.id === id)!)

  return (
    <section id="cine" aria-label="Cinevisión" className="bg-negativo text-blanco">
      <div className="contenedor flex flex-col gap-4 py-8 md:gap-[22px] md:py-12 lg:hidden">
        {/* Sin la línea de abajo (10/12/2026). En el celular, título y bajada en una línea cada uno, centrados y
            del mismo ancho de margen a margen: la letra sigue al ancho de la pantalla (35,7 y 18,9 px a 390), hasta
            el de un celular grande. En tablet, 50 y 23 px como Noticias, y la bajada dice "pantalla grande". */}
        <div className="mb-0.5 flex flex-col gap-2 text-center whitespace-nowrap md:mb-0 md:gap-2.5 md:text-left md:whitespace-normal">
          <h2 className="m-0 font-titulos text-[length:calc(min(100vw-32px,398px)*0.099)] leading-[1.02] font-extrabold tracking-[-0.025em] md:text-[50px]">
            El cine de Fray Bentos
          </h2>
          <p className="m-0 text-[length:calc(min(100vw-32px,398px)*0.0522)] leading-[1.45] text-oscuro-1 md:text-[23px] md:leading-[1.35]">
            Esta semana en la pantalla <span className="hidden md:inline">grande </span>de
            Cinevisión.
          </p>
        </div>
        {peliculas.length ? (
          <CarruselCine peliculas={peliculas} />
        ) : (
          <p className="m-0 text-oscuro-1">La cartelera de esta semana todavía no está cargada.</p>
        )}
        <div className="relative overflow-hidden rounded-[4px] border border-oscuro-borde bg-[#1e1e22] p-3 md:px-[22px] md:py-5">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagen fija y de adorno, ya en WebP */}
          <img
            src="/inicio/cartelera-fondo.webp"
            alt=""
            aria-hidden
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div className="relative z-10 flex flex-col items-start gap-3 md:gap-3.5">
            <p className="m-0 max-w-[165px] font-titulos text-[15px] leading-[1.3] font-bold md:max-w-[300px] md:text-[20px]">
              Consultá todas las películas, horarios y comprá tus entradas desde acá
            </p>
            <Link
              href="/cinevision"
              className="flex min-h-[42px] items-center gap-2 rounded-[3px] bg-acento px-3.5 text-[12px] font-extrabold tracking-[0.1em] text-blanco uppercase no-underline hover:bg-acento-hover md:min-h-[46px] md:px-[18px] md:text-[13px]"
            >
              Ver cartelera
              <IconoFlecha />
            </Link>
          </div>
        </div>
      </div>
      {/* Web: banda oscura como en el celular y carrusel de afiches con el recuadro de la cartelera al final
          (opción B del boceto del 10/12/2026) */}
      <div className="contenedor hidden flex-col gap-[22px] pt-[72px] pb-20 lg:flex">
        <div className="mb-1.5 flex flex-col gap-3">
          <h2 className="m-0 font-titulos text-[64px] leading-[0.95] font-bold tracking-[-0.02em]">
            El cine de Fray Bentos
          </h2>
          <p className="m-0 text-[23px] leading-[1.35] text-oscuro-1">
            Esta semana en la pantalla grande de Cinevisión.
          </p>
        </div>
        {!peliculas.length && (
          <p className="m-0 text-oscuro-1">La cartelera de esta semana todavía no está cargada.</p>
        )}
        <CarruselAfiches peliculas={peliculas} />
      </div>
    </section>
  )
}

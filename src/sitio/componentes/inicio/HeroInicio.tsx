'use client'

import Link from 'next/link'
import { aContinuacion, aMinutos, momentoMontevideo } from '../../lib/grilla'
import { BotonEnVivo } from '../reproductor/BotonEnVivo'
import { IndicadorAlAire } from '../reproductor/IndicadorAlAire'
import { useRadio } from '../reproductor/Radio'
import { IconoFlechaAbajo } from '../ui/iconos'
import { AngloEnMovimiento } from './AngloEnMovimiento'
import { ListaSiguientes } from './ListaSiguientes'

/** Qué parte del programa ya pasó, de 0 a 1. */
function avance(inicio: string, fin: string, minutos: number) {
  const desde = aMinutos(inicio)
  const hasta = fin === '00:00' ? 24 * 60 : aMinutos(fin)
  return Math.min(1, Math.max(0, (minutos - desde) / (hasta - desde)))
}

/**
 * Hero del Inicio (design/LEEME.md, sección 7), claro: el nombre de la radio, la frase y los botones a la
 * izquierda, y detrás el dibujo del Anglo con el río, que se apaga hacia la izquierda y hacia abajo. Encima
 * del muelle flota el panel con el programa al aire (su nombre va en la cabecera) y los tres que siguen.
 * Las medidas de web salen de la pantalla de 1529 px que eligió Maximiliano. En el celular y la tablet el dibujo va
 * entre la frase y el panel, y no se repite el botón de play del encabezado. La página de Radio sigue con
 * HeroEnVivo, sin cambios.
 */
export function HeroInicio({ children }: { children?: React.ReactNode }) {
  const { alAire, grilla, excepciones, ahora } = useRadio()
  const { dia: hoy, minutos } = momentoMontevideo(ahora)
  const siguientes = aContinuacion(grilla, ahora, 3, excepciones)
  const fechaCabecera = new Intl.DateTimeFormat('es-UY', {
    timeZone: 'America/Montevideo',
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  })
    .format(ahora)
    .replace(',', '')
    .replace('.', '')

  return (
    <section
      aria-label="Visión FM 96.5"
      data-hero-inicio
      className="relative isolate overflow-hidden bg-blanco text-marino max-lg:bg-crema"
    >
      {/* Web: el dibujo del Anglo en movimiento lento, con más agua abajo para llenar el hueco debajo de los botones.
          Corrido 11 px más allá del margen porque el dibujo trae un margen blanco propio: así sus líneas más largas
          llegan justo al borde derecho del botón "Escuchar en vivo" (10/12/2026) */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-16 right-[calc(max(24px,50%-620px)-11px)] hidden w-[907px] [mask-image:linear-gradient(90deg,transparent,#000_3%),linear-gradient(0deg,transparent,#000_3%)] [mask-composite:intersect] lg:block"
      >
        <AngloEnMovimiento variante="web" prioridad />
      </div>

      <div
        className={`contenedor relative flex flex-wrap items-center gap-x-14 gap-y-8 pt-10 pb-8 lg:min-h-[max(600px,calc(100svh-103px))] lg:items-start lg:pt-[83px] lg:pb-24 ${children ? 'max-lg:pb-0' : ''}`}
      >
        <div className="flex min-w-0 flex-[999_1_540px] flex-col gap-5 lg:gap-6">
          {/* Web: "Visión FM 96.5 / la radio de / Fray Bentos" a la izquierda. Celular (28/11/2026) y tablet (9/12/2026):
              "La radio de / Fray Bentos / siempre con vos" en Montserrat, con los tamaños y el interlineado de
              la imagen que eligió Maximiliano, a 37 px de cada borde (donde empieza y termina el texto del panel): "Fray Bentos" y "siempre con vos" llenan
              el ancho y "La radio de" queda más corto. "Visión FM 96.5" sigue en el título para los buscadores,
              sin verse. Cada renglón lleva su propio espaciado en em (heredado se volvería px) y se corre a la
              izquierda lo que la letra trae de aire, para que la tinta empiece justo en el margen. En tablet el título
              guarda la proporción del celular: ocupa el 88,3 % del ancho de la tarjeta y queda centrado sobre ella */}
          <h1 className="m-0 font-[family-name:var(--fuente-destacada)] text-[44px] leading-[1.03] font-extrabold tracking-[-0.035em] max-md:mx-[21px] md:max-lg:mx-[calc((100vw-48px)*0.0585)] max-lg:font-[family-name:var(--fuente-hero-celular)] max-lg:leading-none max-lg:font-bold lg:text-[71px]">
            <span className="block max-lg:sr-only">Visión FM 96.5</span>{' '}
            <span className="block max-lg:-ml-[0.08em] max-md:text-[length:calc(min(100vw-74px,406px)*0.1533)] md:max-lg:text-[length:calc((100vw-48px)*0.883*0.1533)] max-lg:tracking-[-0.065em] max-lg:whitespace-nowrap max-lg:first-letter:uppercase">
              la radio de
            </span>{' '}
            <span className="block max-lg:mt-[-0.1502em] max-lg:-ml-[0.08em] max-md:text-[length:calc(min(100vw-74px,406px)*0.18348)] md:max-lg:text-[length:calc((100vw-48px)*0.883*0.18348)] max-lg:tracking-[-0.065em] max-lg:whitespace-nowrap max-lg:text-acento">
              Fray Bentos
            </span>{' '}
            <span className="hidden max-lg:mt-[-0.1242em] max-lg:-ml-[0.01em] max-lg:block max-md:text-[length:calc(min(100vw-74px,406px)*0.13193)] md:max-lg:text-[length:calc((100vw-48px)*0.883*0.13193)] max-lg:tracking-[-0.065em] max-lg:whitespace-nowrap">
              siempre con vos
            </span>
          </h1>
          {/* En web, una idea por renglón. En el celular y la tablet no va: el título queda solo */}
          <p className="m-0 max-w-[520px] text-[17px] leading-[1.5] text-pretty text-marino [text-shadow:0_0_10px_#fff,0_0_4px_#fff] max-lg:hidden lg:text-xl lg:max-w-none">
            <span className="lg:block">Escuchá la radio en vivo,</span>{' '}
            <span className="lg:block">
              leé las noticias de Fray{'\u00a0'}Bentos y Río{'\u00a0'}Negro
            </span>{' '}
            <span className="lg:block">y mirá la cartelera de Cinevisión.</span>
          </p>
          {/* En el celular y la tablet el play ya está en el encabezado: acá no se repite */}
          <div className="hidden gap-4 pt-1 lg:flex lg:flex-wrap">
            <BotonEnVivo variante="inicio" />
            <Link
              href="/radio/programacion"
              className="apretable hidden min-h-[54px] items-center rounded-[3px] border-2 border-marino bg-blanco px-7 text-[13px] font-extrabold tracking-[0.1em] text-marino uppercase no-underline hover:bg-marino hover:text-blanco lg:flex"
            >
              Programación completa
            </Link>
          </div>
        </div>

        {/* Celular y tablet: el dibujo entre el título y el panel. Su fondo blanco toma el color de la crema: se funde el dibujo entero, no la imagen y el video por separado, porque si no la imagen quieta se ve a través del video */}
        <div
          aria-hidden
          className="-mx-4 w-[calc(100%+32px)] md:-mx-6 md:w-[calc(100%+48px)] mix-blend-multiply lg:hidden"
        >
          <AngloEnMovimiento variante="celular" />
        </div>

        <div
          id="programacion"
          className="relative flex min-w-0 flex-[1_1_360px] flex-col rounded-[8px] border border-marino bg-blanco px-5 pt-5 pb-1.5 shadow-[0_14px_40px_rgb(1_16_35/0.14)] lg:px-6 lg:pt-[22px] flotante-claro lg:absolute lg:top-[351px] lg:left-[847.5px] lg:w-[360px]"
        >
          <div className="flex items-center justify-between gap-3 pb-3">
            <h2 className="m-0 flex items-center gap-2 text-xs font-extrabold tracking-[0.12em] text-acento uppercase lg:text-[13px]">
              <IndicadorAlAire className="size-2" />
              {alAire ? alAire.programa.nombre : 'A continuación'}
            </h2>
            <span className="hidden text-[13px] text-meta first-letter:uppercase lg:inline">
              {fechaCabecera}
            </span>
            <Link href="/radio/programacion" className="text-xs font-bold text-marino lg:hidden">
              Ver toda
            </Link>
          </div>
          <div className="relative h-0.5 bg-linea">
            {alAire && (
              <div
                className="absolute inset-0 origin-left bg-acento"
                style={{ transform: `scaleX(${avance(alAire.inicio, alAire.fin, minutos)})` }}
              />
            )}
          </div>
          <ListaSiguientes siguientes={siguientes} hoy={hoy} claro />
        </div>
        {/* La crema termina en el panel: la publicidad ya va sobre blanco */}
        {children && (
          <div data-fin-crema className="-mx-4 w-[calc(100%+32px)] bg-blanco px-4 py-7 md:-mx-6 md:w-[calc(100%+48px)] md:px-6 md:py-12 lg:hidden">
            {children}
          </div>
        )}
      </div>

      <a
        href="#despues-del-hero"
        className="invitacion-titilar absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[11px] font-extrabold tracking-[0.16em] text-meta uppercase no-underline hover:text-marino lg:flex"
      >
        <IconoFlechaAbajo tamano={18} className="invitacion-bajar" />
        Deslizá para seguir
      </a>
    </section>
  )
}

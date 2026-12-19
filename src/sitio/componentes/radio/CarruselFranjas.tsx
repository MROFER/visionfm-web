'use client'

import { useRef, useState } from 'react'

import type { Franja } from '../../lib/franjas'
import { IconoChevron } from '../ui/iconos'

/**
 * Un día en Visión: las cuatro franjas (mañanas, tardes, noches y madrugadas) en un carrusel justo debajo de
 * los pilares, sin título aparte (boceto del 19/12/2026). Mañanas y tardes en claro, noches y madrugadas en
 * oscuro; cada una con su texto y, en web, sus programas de la grilla a la derecha (en el celular, solo el texto). No avanza solo: en web se pasa con las flechas y en el
 * celular deslizando, y los puntitos llevan a cada franja. En el celular asoma la siguiente.
 */
export function CarruselFranjas({ franjas }: { franjas: (Franja & { texto?: string })[] }) {
  const cinta = useRef<HTMLDivElement>(null)
  const [actual, setActual] = useState(0)
  // Mientras se desliza hacia la franja elegida con una flecha o un puntito, los puntos no siguen el recorrido
  const yendo = useRef<number | null>(null)

  const paso = () => {
    const el = cinta.current
    const primera = el?.firstElementChild as HTMLElement | null
    if (!el || !primera) return 1
    const segunda = primera.nextElementSibling as HTMLElement | null
    return segunda ? segunda.offsetLeft - primera.offsetLeft : el.clientWidth
  }
  const alDeslizar = () => {
    const el = cinta.current
    if (!el) return
    if (yendo.current !== null) {
      if (Math.abs(el.scrollLeft - yendo.current * paso()) > 2) return
      yendo.current = null
    }
    setActual(Math.min(franjas.length - 1, Math.round(el.scrollLeft / paso())))
  }
  const ir = (i: number) => {
    const destino = Math.max(0, Math.min(franjas.length - 1, i))
    yendo.current = destino
    cinta.current?.scrollTo({ left: destino * paso(), behavior: 'smooth' })
    setActual(destino)
  }

  return (
    <div>
      <div
        ref={cinta}
        onScroll={alDeslizar}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Un día en Visión"
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:gap-6 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {franjas.map((f, i) => (
          <section
            key={f.clave}
            aria-roledescription="franja"
            aria-label={`${f.titulo}, ${i + 1} de ${franjas.length}`}
            className={`flex w-[calc(100%-28px)] shrink-0 snap-start flex-col gap-6 rounded-[8px] p-5 md:min-h-[260px] md:w-full md:flex-row md:justify-between md:gap-10 md:px-8 md:py-9 ${
              f.oscura ? 'bg-marino text-blanco' : 'bg-suave text-tinta'
            }`}
          >
            <div className="flex flex-col gap-2 md:max-w-[440px]">
              <span className={`text-[11px] font-extrabold md:text-xs ${f.oscura ? 'text-vivo' : 'text-acento'}`}>
                {f.horario}
              </span>
              <h3 className="m-0 font-titulos text-[28px] leading-[1.05] font-extrabold tracking-[-0.015em] md:text-[34px]">
                {f.titulo}
              </h3>
              {f.texto && (
                <p className={`m-0 mt-1 text-[15px] leading-[1.55] md:text-base ${f.oscura ? 'text-oscuro-1' : 'text-texto-2'}`}>
                  {f.texto}
                </p>
              )}
            </div>
            <ol className="m-0 hidden list-none p-0 md:block md:w-[44%] md:shrink-0">
              {f.programas.length ? (
                f.programas.map((p) => (
                  <li
                    key={`${p.inicio}-${p.nombre}`}
                    className={`flex gap-4 border-b py-2 text-sm last:border-b-0 md:gap-6 md:text-[15px] ${
                      f.oscura ? 'border-oscuro-linea' : 'border-linea'
                    }`}
                  >
                    <span className={`w-11 shrink-0 text-xs font-extrabold tabular-nums md:text-[13px] ${f.oscura ? 'text-vivo' : 'text-acento'}`}>
                      {p.inicio}
                    </span>
                    <span className="font-titulos font-bold">{p.nombre}</span>
                  </li>
                ))
              ) : (
                <li className={`py-2 text-sm ${f.oscura ? 'text-oscuro-1' : 'text-texto-2'}`}>
                  Suena la música de Visión.
                </li>
              )}
            </ol>
          </section>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-4 md:mt-5">
        <Flecha atras desactivada={actual === 0} onClick={() => ir(actual - 1)} />
        <div className="flex items-center gap-1.5">
          {franjas.map((f, i) => (
            <button
              key={f.clave}
              type="button"
              onClick={() => ir(i)}
              aria-label={f.titulo}
              aria-current={i === actual ? 'true' : undefined}
              className="flex h-6 cursor-pointer items-center px-0.5"
            >
              <span
                className={`block rounded-full transition-all duration-200 ${
                  i === actual ? 'h-[5px] w-5 bg-acento' : 'size-[7px] bg-linea hover:bg-oscuro-2'
                }`}
              />
            </button>
          ))}
        </div>
        <Flecha desactivada={actual === franjas.length - 1} onClick={() => ir(actual + 1)} />
      </div>
    </div>
  )
}

function Flecha({ atras, desactivada, onClick }: { atras?: boolean; desactivada: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desactivada}
      aria-label={atras ? 'Franja anterior' : 'Franja siguiente'}
      className="hidden size-9 cursor-pointer items-center justify-center rounded-full border border-tinta text-tinta hover:bg-tinta hover:text-blanco disabled:cursor-default disabled:border-linea disabled:text-linea disabled:hover:bg-transparent md:flex"
    >
      <IconoChevron tamano={16} className={atras ? 'rotate-180' : undefined} />
    </button>
  )
}

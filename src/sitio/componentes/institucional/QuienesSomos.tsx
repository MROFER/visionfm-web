import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'

import type { Institucional } from '@/payload-types'
import type { Integrante } from '../../datos/institucional'
import { iniciales } from '../../lib/iniciales'
import { convertidoresNota } from '../noticias/convertidores'
import { BotonEnVivo } from '../reproductor/BotonEnVivo'
import { Foto } from '../ui/Foto'

type TextoRico = NonNullable<Institucional['quienesSomos']>

/*
 * Quiénes somos (17/12/2026), contada como una historia: el texto principal debajo del título, secciones
 * numeradas (la historia con su línea de tiempo, la identidad con sus pilares, las raíces, la evolución y el
 * equipo) y un recuadro oscuro de cierre. Los textos salen del panel (Institucional).
 */

/** Las líneas de una frase del panel: cada renglón es una, y la segunda sale en naranja. */
function Lineas({ frase, naranja = 'text-acento' }: { frase: string; naranja?: string }) {
  return frase
    .split('\n')
    .filter((l) => l.trim())
    .map((l, i) => (
      <span key={`${i}-${l}`} className={`block ${i === 1 ? naranja : ''}`}>
        {l}
      </span>
    ))
}

/**
 * La apertura, con la misma forma que las secciones: a la izquierda la frase (acompaña al bajar en web) y a la
 * derecha el texto principal, con el primer párrafo más grande y una cita para la frase que se quiere destacar.
 */
export function Apertura({ frase, texto }: { frase: string; texto: TextoRico | null }) {
  return (
    <section
      aria-label="Quiénes somos"
      className="grid gap-6 md:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16"
    >
      <p className="m-0 font-titulos text-[30px] leading-[1.12] font-bold tracking-[-0.01em] text-balance md:text-[44px] lg:sticky lg:top-28 lg:self-start">
        <Lineas frase={frase} />
      </p>
      {texto && (
        <div className="apertura">
          <RichText data={texto} converters={convertidoresNota()} />
        </div>
      )}
    </section>
  )
}

/**
 * Una sección: a la izquierda el número, la etiqueta y el título (que acompaña al bajar en web), y a la derecha
 * el texto. `columna` va debajo del texto; `debajo`, a todo el ancho, debajo de las dos columnas.
 */
export function Seccion({
  numero,
  etiqueta,
  titulo,
  texto,
  columna,
  debajo,
}: {
  numero: number
  etiqueta: string
  titulo: string
  texto: TextoRico | null
  columna?: React.ReactNode
  debajo?: React.ReactNode
}) {
  const id = `seccion-${numero}`
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-8 border-t border-linea pt-8 md:gap-12 md:pt-14"
    >
      <div className="grid gap-5 md:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16">
        <div className="flex flex-col gap-2.5 lg:sticky lg:top-28 lg:self-start">
          <span className="text-[11px] font-extrabold tracking-[0.12em] text-acento uppercase md:text-xs">
            {String(numero).padStart(2, '0')} · {etiqueta}
          </span>
          <h2
            id={id}
            className="m-0 font-titulos text-[28px] leading-[1.12] font-bold tracking-[-0.01em] text-balance md:text-[40px]"
          >
            {titulo}
          </h2>
        </div>
        <div className="flex flex-col gap-8 md:gap-10">
          {texto && (
            <div className="cuerpo-nota text-[17px] md:text-lg">
              <RichText data={texto} converters={convertidoresNota()} />
            </div>
          )}
          {columna}
        </div>
      </div>
      {debajo}
    </section>
  )
}

/** Los pilares de la identidad: de a dos en web, cada uno con una raya naranja arriba. Sin tarjetas. */
export function Pilares({ pilares }: { pilares: { titulo: string; texto: string }[] }) {
  if (!pilares.length) return null
  return (
    <ul className="m-0 grid list-none gap-x-8 gap-y-6 p-0 md:grid-cols-2">
      {pilares.map((p) => (
        <li key={p.titulo} className="flex flex-col gap-1.5 border-t-2 border-acento pt-3.5">
          <h3 className="m-0 font-titulos text-lg leading-tight font-bold md:text-xl">
            {p.titulo}
          </h3>
          {p.texto && (
            <p className="m-0 text-[15px] leading-[1.55] text-meta md:text-base">{p.texto}</p>
          )}
        </li>
      ))}
    </ul>
  )
}

/** Las caras del equipo, encimadas, con cuántos son y el botón a la página de Equipo. */
export function EquipoEnBreve({ personas }: { personas: Integrante[] }) {
  const caras = personas.slice(0, 6)
  const resto = personas.length - caras.length
  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex items-center gap-4">
        <ul className="m-0 flex list-none p-0">
          {caras.map((p, i) => (
            <li
              key={p.id}
              className={`relative size-12 overflow-hidden rounded-full bg-sin-foto ring-[3px] ring-blanco md:size-14 ${i ? '-ml-2 md:-ml-3' : ''}`}
            >
              <Foto
                imagen={p.foto}
                sizes="56px"
                textoSinFoto={iniciales(p.nombre)}
                className="absolute inset-0 size-full font-titulos text-sm! font-bold! text-meta/70"
              />
              <span className="sr-only">{p.nombre}</span>
            </li>
          ))}
        </ul>
        {resto > 0 && <span className="text-sm font-semibold text-meta">y {resto} más</span>}
      </div>
      <Link
        href="/institucional/equipo"
        className="group flex items-center gap-2 rounded-[8px] bg-tinta px-5 py-3 text-sm font-bold text-blanco no-underline hover:bg-tinta/90"
      >
        Conocé al equipo
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
          →
        </span>
      </Link>
    </div>
  )
}

/** El cierre: la frase en grande (la segunda línea en naranja), la radio y dos caminos, escuchar o sumarse. */
export function Cierre({ frase }: { frase: string }) {
  return (
    <section
      aria-label="Cierre"
      className="flex flex-col items-start gap-6 rounded-[16px] bg-tinta px-6 py-10 text-blanco md:gap-8 md:px-14 md:py-16"
    >
      <p className="m-0 max-w-[860px] font-titulos text-[30px] leading-[1.1] font-bold tracking-[-0.01em] md:text-[52px]">
        <Lineas frase={frase} naranja="text-vivo-claro" />
      </p>
      <span className="text-sm font-semibold text-blanco/70 md:text-[15px]">
        Visión FM 96.5 · Fray Bentos, Uruguay
      </span>
      <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row">
        <BotonEnVivo variante="inicio" />
        <Link
          href="/institucional/sumarse"
          className="flex min-h-[54px] items-center justify-center rounded-[3px] border border-blanco/40 px-7 text-[13px] font-extrabold tracking-[0.1em] text-blanco uppercase no-underline hover:border-blanco"
        >
          Quiero sumarme
        </Link>
      </div>
    </section>
  )
}

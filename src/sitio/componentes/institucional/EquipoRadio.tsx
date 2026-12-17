'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import type { GrupoEquipo, Integrante } from '../../datos/institucional'
import { iniciales } from '../../lib/iniciales'
import { Foto } from '../ui/Foto'
import { IconoCerrar } from '../ui/iconos'

/** Las áreas del equipo, en el orden del diseño (design/LEEME.md, sección 7). Columnistas va aparte. */
const AREAS: { grupo: Exclude<GrupoEquipo, 'columnistas'>; titulo: string }[] = [
  { grupo: 'direccion', titulo: 'Dirección' },
  { grupo: 'produccion-general', titulo: 'Producción general' },
  { grupo: 'conduccion', titulo: 'Conducción' },
  { grupo: 'tecnico', titulo: 'Equipo técnico' },
]

type Persona = Integrante & { area: string }

/**
 * El equipo (boceto del 17/12/2026): una sola grilla de tarjetas, en el orden de las áreas, con el área arriba
 * del nombre. Al tocar una tarjeta se abre su ficha, con la biografía, el programa que conduce y su frase. Los
 * columnistas van después, en una lista: semanales con su día y mensuales. Sin foto, las iniciales.
 */
export function EquipoRadio({ grupos }: { grupos: Record<GrupoEquipo, Integrante[]> }) {
  const personas: Persona[] = AREAS.flatMap(({ grupo, titulo }) =>
    grupos[grupo].map((p) => ({ ...p, area: titulo })),
  )
  const [abierta, setAbierta] = useState<Persona | null>(null)
  const columnistas = grupos.columnistas
  return (
    <div className="flex flex-col gap-10 md:gap-16">
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-6">
        {personas.map((p) => (
          <Tarjeta key={p.id} persona={p} abrir={() => setAbierta(p)} />
        ))}
      </ul>
      {columnistas.length > 0 && <Columnistas lista={columnistas} />}
      <Ficha persona={abierta} cerrar={() => setAbierta(null)} />
    </div>
  )
}

const sombra = 'shadow-[0_2px_6px_rgb(1_16_35/0.05),0_8px_20px_rgb(1_16_35/0.05)]'

/** La foto 4:5 y, debajo, el área, el nombre y el programa o el puesto. Toda la tarjeta abre la ficha. */
function Tarjeta({ persona: p, abrir }: { persona: Persona; abrir: () => void }) {
  return (
    <li className="flex">
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className={`group flex flex-1 cursor-pointer flex-col overflow-hidden rounded-[12px] border border-linea bg-blanco p-0 text-left text-tinta transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:shadow-[0_4px_10px_rgb(1_16_35/0.08),0_14px_30px_rgb(1_16_35/0.1)] motion-reduce:hover:translate-y-0 ${sombra}`}
      >
        <span className="relative block aspect-[4/5] w-full overflow-hidden bg-sin-foto">
          <Foto
            imagen={p.foto}
            sizes="(min-width: 1024px) 292px, (min-width: 640px) 32vw, 50vw"
            textoSinFoto={iniciales(p.nombre)}
            className="absolute inset-0 size-full object-[center_30%] font-titulos text-[40px]! font-bold! text-meta/60 md:text-[56px]!"
          />
        </span>
        <span className="flex w-full flex-1 flex-col gap-0.5 px-3 pt-2.5 pb-3 md:gap-1 md:px-4 md:pt-3.5 md:pb-4">
          <span className="text-[10px] font-extrabold tracking-[0.12em] text-acento uppercase md:text-[11px]">
            {p.area}
          </span>
          <span className="font-titulos text-[15px] leading-tight font-bold md:text-lg">{p.nombre}</span>
          <span className="text-xs leading-[1.35] text-meta md:text-sm">{p.programa?.nombre ?? p.rol}</span>
          <span className="mt-auto flex items-center gap-1 pt-1.5 text-xs font-semibold text-tinta md:pt-2.5 md:text-[13px]">
            Ver ficha
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
              +
            </span>
          </span>
        </span>
      </button>
    </li>
  )
}

/**
 * La ficha de una persona, en una ventana: centrada en web, con la foto a la izquierda, y como hoja que sube
 * desde abajo en el celular. Se cierra con la cruz, con Escape o tocando afuera.
 */
function Ficha({ persona: p, cerrar }: { persona: Persona | null; cerrar: () => void }) {
  const ventana = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ventana.current
    if (!d) return
    if (p && !d.open) d.showModal()
    if (!p && d.open) d.close()
  }, [p])
  return (
    <dialog
      ref={ventana}
      onClose={cerrar}
      onClick={(e) => e.target === e.currentTarget && cerrar()}
      aria-labelledby="ficha-nombre"
      className="m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-[18px] border-0 bg-blanco p-0 text-tinta shadow-[0_-10px_40px_rgb(1_16_35/0.2)] backdrop:bg-tinta/45 backdrop:backdrop-blur-[2px] md:m-auto md:max-h-[86dvh] md:w-[min(760px,calc(100%-48px))] md:rounded-[16px] md:shadow-[0_24px_60px_rgb(1_16_35/0.28)]"
    >
      {p && (
        <div className="relative grid md:grid-cols-[240px_minmax(0,1fr)]">
          <button
            type="button"
            onClick={cerrar}
            aria-label="Cerrar la ficha"
            className="absolute top-3 right-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full border border-linea bg-blanco/90 text-tinta hover:border-tinta/30"
          >
            <IconoCerrar />
          </button>
          <div className="relative hidden bg-sin-foto md:block">
            <Foto
              imagen={p.foto}
              sizes="240px"
              textoSinFoto={iniciales(p.nombre)}
              className="absolute inset-0 size-full object-[center_30%] font-titulos text-[64px]! font-bold! text-meta/60"
            />
          </div>
          <div className="flex flex-col gap-3 px-5 pt-6 pb-7 md:px-8 md:pt-8 md:pb-9">
            <div className="flex items-center gap-3.5">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-full bg-sin-foto md:hidden">
                <Foto
                  imagen={p.foto}
                  sizes="64px"
                  textoSinFoto={iniciales(p.nombre)}
                  className="absolute inset-0 size-full font-titulos text-xl! font-bold! text-meta/60"
                />
              </span>
              <div className="flex flex-col gap-1 pr-10">
                <span className="text-[11px] font-extrabold tracking-[0.12em] text-acento uppercase">{p.area}</span>
                <h2 id="ficha-nombre" className="m-0 font-titulos text-2xl leading-tight font-bold md:text-[30px]">
                  {p.nombre}
                </h2>
                <span className="text-sm text-meta md:text-[15px]">{p.rol}</span>
              </div>
            </div>
            {p.programa && (
              <Link
                href={`/radio/programacion#${p.programa.slug}`}
                className="flex items-center gap-2 self-start rounded-full border border-linea bg-suave py-1.5 pr-3.5 pl-3 text-sm font-semibold text-tinta no-underline hover:border-tinta/30"
              >
                <span aria-hidden className="size-2 rounded-full bg-acento" />
                Conduce {p.programa.nombre}
              </Link>
            )}
            {p.bio ? (
              <p className="m-0 text-base leading-[1.65] text-texto-2 md:text-[17px]">{p.bio}</p>
            ) : (
              <p className="m-0 text-[15px] text-meta">Pronto vamos a sumar su historia.</p>
            )}
            {p.frase && (
              <blockquote className="m-0 mt-1 border-l-2 border-acento pl-4 font-titulos text-lg leading-[1.45] font-semibold italic md:text-xl">
                «{p.frase}»
              </blockquote>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}

/** Los columnistas en una tarjeta: semanales con su día, mensuales aparte. Sin fotos. */
function Columnistas({ lista }: { lista: Integrante[] }) {
  const semanales = lista.filter((c) => c.frecuencia !== 'mensual')
  const mensuales = lista.filter((c) => c.frecuencia === 'mensual')
  return (
    <section aria-labelledby="titulo-columnistas">
      <h2 id="titulo-columnistas" className="m-0 mb-1.5 font-titulos text-2xl leading-tight font-bold md:text-[28px]">
        Columnistas
      </h2>
      <p className="m-0 mb-4 text-[15px] text-texto-2 md:mb-6 md:text-base">
        Las voces que se suman a los programas cada semana o cada mes.
      </p>
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {[
          { titulo: 'Cada semana', gente: semanales },
          { titulo: 'Cada mes', gente: mensuales },
        ].map(({ titulo, gente }) =>
          gente.length ? (
            <div key={titulo} className={`rounded-[14px] border border-linea bg-blanco p-2 md:p-3 ${sombra}`}>
              <h3 className="m-0 px-3 pt-2 pb-1 text-[11px] font-extrabold tracking-[0.12em] text-meta uppercase md:text-xs">
                {titulo}
              </h3>
              <ul className="m-0 list-none p-0">
                {gente.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-start justify-between gap-3 border-b border-linea px-3 py-3 last:border-b-0"
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-[15px] font-bold md:text-base">{c.nombre}</span>
                      <span className="text-[13px] leading-[1.45] text-meta md:text-sm">{c.rol}</span>
                    </span>
                    {c.dia && (
                      <span className="shrink-0 rounded-full bg-suave px-2.5 py-1 text-xs font-semibold text-tinta capitalize">
                        {c.dia}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </div>
    </section>
  )
}

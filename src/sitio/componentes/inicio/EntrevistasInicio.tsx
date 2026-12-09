import Link from 'next/link'

import type { TarjetaEntrevista } from '../../datos/formas'
import { fechaCortaConAnio, fechaDia } from '../../lib/fecha'
import { duracionAudio } from '../../lib/formato'
import { BotonEntrevista } from '../radio/BotonEntrevista'
import { Foto } from '../ui/Foto'
import { IconoChevron, IconoMicrofono } from '../ui/iconos'
import { TituloSeccion } from '../ui/TituloSeccion'

/**
 * Últimas entrevistas. El play las pasa con el mismo audio de la radio y el nombre lleva a la página de
 * cada una. Sin buscador: para buscar se entra por "Todas las entrevistas", que en web va al lado del
 * título y en el celular al final. En el celular, según el boceto del 8/12/2026: tarjetas con la foto y
 * el play encima, y el programa, la fecha y la duración en una línea.
 */
export function EntrevistasInicio({ entrevistas }: { entrevistas: TarjetaEntrevista[] }) {
  return (
    <section id="radio" className="contenedor pt-6 pb-6 lg:border-b lg:border-linea lg:pt-12 lg:pb-10">
      <TituloSeccion
        titulo={
          <>
            <span className="lg:hidden">Últimas entrevistas</span>
            <span className="hidden lg:inline">Entrevistas</span>
          </>
        }
        kicker="Escuchá de nuevo"
        bajada="Charlas, análisis y protagonistas de la región. Escuchalas en la radio y acá."
        limpioEnCelular
      >
        <Link href="/radio/entrevistas" className="etiqueta hidden tracking-[0.08em] lg:inline">
          Todas las entrevistas →
        </Link>
      </TituloSeccion>
      {entrevistas.length ? (
        <ol className="m-0 mt-[18px] flex list-none flex-col gap-2 p-0 lg:mt-2 lg:block">
          {entrevistas.map((e) => {
            const href = `/radio/entrevistas/${e.slug}`
            const titulo = `${e.entrevistado}: ${e.tema}`
            return (
              <li
                key={e.id}
                className="lg:flex lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-3 lg:border-b lg:border-linea lg:py-[18px]"
              >
                {/* Celular */}
                <div className="grid grid-cols-[27%_1fr] items-center gap-3 rounded-[6px] border border-linea p-2 lg:hidden">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[4px]">
                    <Foto imagen={e.foto} sizes="120px" className="h-full w-full" />
                    <BotonEntrevista
                      entrevista={e}
                      tamano={18}
                      className="absolute right-[5px] bottom-[5px] flex size-10 items-center justify-center rounded-full border-2 border-tinta bg-blanco text-tinta shadow-[0_1px_3px_rgba(0,0,0,0.25)] hover:bg-tinta hover:text-blanco"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col gap-[5px]">
                    <Link href={href} className="font-titulos text-sm leading-[1.25] font-bold text-pretty no-underline">
                      {titulo}
                    </Link>
                    <span className="flex flex-wrap items-center gap-x-[3px] text-[11px] text-meta">
                      <span>{e.programa ? `En ${e.programa.nombre}` : 'Visión FM 96.5'}</span>
                      <span aria-hidden>·</span>
                      <span>{fechaCortaConAnio(e.fecha)}</span>
                      {e.duracion ? (
                        <>
                          <span aria-hidden>·</span>
                          <span className="flex items-center gap-[3px]">
                            <IconoMicrofono tamano={11} />
                            {duracionAudio(e.duracion)}
                          </span>
                        </>
                      ) : null}
                    </span>
                  </div>
                </div>

                {/* Web */}
                <div className="hidden lg:contents">
                  <BotonEntrevista
                    entrevista={e}
                    tamano={14}
                    className="flex size-12 shrink-0 items-center justify-center border-2 border-tinta bg-blanco hover:bg-tinta hover:text-blanco"
                  />
                  <span className="w-40 text-[13px] font-bold text-meta">{fechaDia(e.fecha)}</span>
                  <Link href={href} className="min-w-60 flex-1 font-titulos text-[22px] leading-[1.2] font-semibold no-underline">
                    {titulo}
                  </Link>
                  <span className="text-[13px] text-meta">
                    {e.programa ? `En ${e.programa.nombre}` : 'Visión FM 96.5'}
                    {e.duracion ? ` · ${duracionAudio(e.duracion)}` : ''}
                  </span>
                </div>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="py-6 text-texto-2">Todavía no hay entrevistas publicadas.</p>
      )}
      {/* En el celular, las dos líneas miden lo mismo: la de abajo va más grande para igualar a la negrita */}
      <Link
        href="/radio/entrevistas"
        className="mt-3.5 flex items-center gap-2.5 rounded-[8px] bg-tinta px-3 py-[13px] text-blanco no-underline hover:bg-acento lg:hidden"
      >
        <IconoMicrofono tamano={24} className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="inline-flex flex-col gap-0.5">
            <span className="font-titulos text-[min(14.5px,calc((100vw-120px)/18.7))] leading-[1.25] font-bold whitespace-nowrap">
              Escuchá de nuevo todas las entrevistas
            </span>
            <span className="text-[min(13.9px,calc((100vw-120px)/19.5))] whitespace-nowrap text-oscuro-2">
              También disponibles en Spotify y YouTube
            </span>
          </span>
        </span>
        <IconoChevron className="shrink-0 text-oscuro-2" />
      </Link>
    </section>
  )
}

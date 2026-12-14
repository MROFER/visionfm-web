'use client'

import { useState } from 'react'

import type { ProgramaCompleto } from '../../datos/tipos'
import {
  aMinutos,
  DIAS,
  momentoMontevideo,
  programacionDelDia,
  proximaSemana,
  type Dia,
} from '../../lib/grilla'
import { IndicadorAlAire } from '../reproductor/IndicadorAlAire'
import { useRadio } from '../reproductor/Radio'
import { FILA_PESTANAS, Recuadro } from '../ui/Recuadro'

/** La foto del programa al aire, de fondo: con 640 px alcanza, va desenfocada. */
const fondoDe = (foto: ProgramaCompleto['foto']) =>
  foto
    ? (foto.tamanos.find((t) => t.ancho >= 640)?.url ?? foto.url)
    : '/radio/fondo-entrevista.webp'

const NOMBRES: Record<Dia, [string, string]> = {
  lun: ['Lunes', 'Lun'],
  mar: ['Martes', 'Mar'],
  mie: ['Miércoles', 'Mié'],
  jue: ['Jueves', 'Jue'],
  vie: ['Viernes', 'Vie'],
  sab: ['Sábado', 'Sáb'],
  dom: ['Domingo', 'Dom'],
}

/** Minuto del día en que termina: un programa que termina a medianoche ("00:00") cuenta como 24:00. */
const finEnMinutos = (inicio: string, fin: string) =>
  aMinutos(fin) <= aMinutos(inicio) ? 24 * 60 : aMinutos(fin)

/**
 * Pestañas por día y la grilla de ese día. Arranca en el día de hoy en Montevideo; cada pestaña es la
 * próxima fecha de ese día, con sus cambios de grilla. Hoy, lo que ya terminó queda plegado arriba y la
 * lista empieza por lo que suena o por lo que viene. Lo que suena va en una tarjeta de vidrio sobre la foto del
 * programa desenfocada, como el encabezado de cada entrevista, con el ecualizador de "Al aire" (14/12/2026).
 */
export function GrillaSemanal({ programas }: { programas: ProgramaCompleto[] }) {
  const { ahora, alAire, excepciones } = useRadio()
  const [elegido, setElegido] = useState<Dia | null>(null)
  const [verPasados, setVerPasados] = useState(false)
  const { dia: hoy, minutos } = momentoMontevideo(ahora)
  const dia = elegido ?? hoy
  const delDia = programacionDelDia(programas, proximaSemana(ahora)[dia], excepciones)
  const siguiente =
    dia === hoy ? delDia.findIndex((e) => finEnMinutos(e.inicio, e.fin) > minutos) : 0
  const pasados = siguiente === -1 ? delDia.length : siguiente
  const emisiones = verPasados ? delDia : delDia.slice(pasados)

  return (
    <div>
      <div
        role="tablist"
        aria-label="Días"
        className={`mb-2 flex overflow-x-auto md:flex-wrap md:gap-x-1 md:overflow-visible ${FILA_PESTANAS}`}
      >
        {DIAS.map((d) => (
          <button
            key={d}
            type="button"
            role="tab"
            id={`dia-${d}`}
            aria-selected={d === dia}
            aria-controls="grilla-del-dia"
            onClick={() => setElegido(d)}
            className={`relative isolate flex min-h-11 shrink-0 cursor-pointer items-center px-3 text-[13px] tracking-[0.08em] uppercase hover:text-acento md:min-h-12 md:text-sm ${
              d === dia ? 'font-extrabold' : 'font-semibold'
            }`}
          >
            <span>
              <span className="md:hidden">{NOMBRES[d][1]}</span>
              <span className="hidden md:inline">{NOMBRES[d][0]}</span>
            </span>
            {d === dia && <Recuadro />}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="grilla-del-dia" aria-labelledby={`dia-${dia}`}>
        {pasados > 0 && (
          <button
            type="button"
            onClick={() => setVerPasados((v) => !v)}
            aria-expanded={verPasados}
            className="etiqueta my-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[3px] border border-linea py-3 text-[11px] text-meta hover:text-tinta"
          >
            {verPasados ? 'Ocultar lo que ya pasó' : `Ver lo que ya pasó hoy (${pasados})`}
            <span aria-hidden>{verPasados ? '↓' : '↑'}</span>
          </button>
        )}
        {emisiones.length ? (
          <ol className="m-0 list-none p-0">
            {emisiones.map((e) => {
              const suena =
                alAire !== null &&
                alAire.programa.id === e.programa.id &&
                alAire.fecha === e.fecha &&
                alAire.inicio === e.inicio
              const contenido = (
                <>
                  <span className="flex w-24 shrink-0 flex-col gap-1 md:w-auto md:gap-1.5">
                    <span className="text-sm font-extrabold tabular-nums md:text-[17px]">
                      {e.inicio}–{e.fin}
                    </span>
                    {suena && (
                      <span className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.1em] uppercase md:text-[11px]">
                        <IndicadorAlAire siempre className="h-3 w-3" />
                        Al aire
                      </span>
                    )}
                    {e.especial && !suena && (
                      <span className="text-[10px] font-extrabold tracking-[0.1em] text-meta uppercase md:text-[11px]">
                        Especial
                      </span>
                    )}
                  </span>
                  <span className="flex min-w-0 flex-col gap-[3px] md:gap-1.5">
                    <span className="font-titulos text-xl leading-[1.15] font-bold md:text-[26px]">
                      {e.programa.nombre}
                    </span>
                    {e.programa.descripcion && (
                      <span className="hidden text-base leading-[1.55] text-texto-2 md:block">
                        {e.programa.descripcion}
                      </span>
                    )}
                    {e.programa.conduccion && (
                      <span className="text-[13px] text-meta md:hidden">
                        {e.programa.conduccion}
                      </span>
                    )}
                  </span>
                  <span className="hidden text-[15px] text-meta md:block">
                    {e.programa.conduccion}
                  </span>
                </>
              )
              const fila =
                'flex gap-3.5 py-4 md:grid md:grid-cols-[150px_minmax(0,1fr)_260px] md:items-start md:gap-6 md:py-[22px]'
              return (
                <li
                  key={`${e.programa.id}-${e.inicio}`}
                  aria-current={suena ? 'true' : undefined}
                  className={
                    suena
                      ? 'relative isolate -mx-4 my-2 overflow-hidden rounded-[16px] p-2.5 md:-mx-6 md:p-3'
                      : `${fila} border-b border-linea`
                  }
                >
                  {suena ? (
                    <>
                      {/* La foto del programa, desenfocada, de fondo; sin foto, la de las entrevistas */}
                      <span
                        aria-hidden
                        className="absolute -inset-8 -z-10 bg-cover bg-center blur-[28px] saturate-[1.1]"
                        style={{ backgroundImage: `url(${fondoDe(e.programa.foto)})` }}
                      />
                      <div
                        className={`${fila} rounded-[10px] border border-blanco/70 bg-[rgba(252,250,247,0.74)] px-3.5 backdrop-blur-[18px] md:px-5`}
                      >
                        {contenido}
                      </div>
                    </>
                  ) : (
                    contenido
                  )}
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="py-8 text-texto-2">
            {delDia.length
              ? 'La programación de hoy ya terminó: suena la música de Visión.'
              : 'Este día no hay programas cargados: suena la música de Visión.'}
          </p>
        )}
      </div>
    </div>
  )
}

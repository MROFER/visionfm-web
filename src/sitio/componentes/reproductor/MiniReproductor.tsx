'use client'

import Link from 'next/link'

import { reloj } from '../../lib/formato'
import { IconoCargando, IconoPausa, IconoPlay } from '../ui/iconos'
import { useRadio } from './Radio'

/**
 * La entrevista que suena, en una barra fija abajo (design/LEEME.md, sección 6). La radio en vivo ya se
 * controla desde el encabezado.
 *
 * - Celular y tablet: la barra de siempre, solo mientras suena.
 * - Web, desde 1024 px (13/12/2026): mientras haya una entrevista cargada, suene o esté en pausa, con
 *   avance, −15 s, +15 s y velocidad. Así el play de cualquier fila, en cualquier página del archivo, tiene
 *   dónde verse y manejarse. "Volver al vivo" deja la entrevista y pone la radio.
 */
export function MiniReproductor() {
  const { entrevista } = useRadio()
  if (!entrevista) return null
  return (
    <>
      {entrevista.sonando && <BarraCelular />}
      <BarraWeb />
    </>
  )
}

const enlaceDe = (slug?: string) => (slug ? `/radio/entrevistas/${slug}` : '/radio/entrevistas')

function BarraCelular() {
  const { entrevista, reproducirEntrevista } = useRadio()
  if (!entrevista) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t-[3px] border-acento bg-tinta py-2.5 pr-3 pl-4 text-blanco lg:hidden">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.1em] text-vivo-claro uppercase">
          <span aria-hidden className="size-1.5 bg-vivo" />
          Entrevista
        </span>
        <Link
          href={enlaceDe(entrevista.slug)}
          className="truncate text-[15px] font-bold text-blanco no-underline"
        >
          {entrevista.titulo}
        </Link>
      </span>
      <button
        type="button"
        onClick={() => reproducirEntrevista(entrevista)}
        aria-label="Pausar la entrevista"
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-acento text-blanco"
      >
        <IconoPausa />
      </button>
    </div>
  )
}

const comoVelocidad = (v: number) => `${String(v).replace('.', ',')}×`

function BarraWeb() {
  const {
    entrevista: e,
    reproducirEntrevista,
    buscar,
    velocidad,
    cambiarVelocidad,
    alternar,
  } = useRadio()
  if (!e) return null
  const lista = e.duracion > 0
  const pastilla =
    'h-8 cursor-pointer rounded-full border border-oscuro-linea px-3 text-[13px] font-bold text-blanco tabular-nums hover:border-blanco disabled:cursor-default disabled:opacity-40'
  return (
    <>
      {/* Lugar para la barra, así no tapa el pie */}
      <div aria-hidden className="hidden h-[76px] lg:block" />
      <section
        aria-label="Reproductor de entrevistas"
        className="fixed inset-x-0 bottom-0 z-40 hidden border-t-[3px] border-acento bg-tinta text-blanco lg:block"
      >
        <div className="contenedor flex h-[73px] items-center gap-5">
          <button
            type="button"
            onClick={() => reproducirEntrevista(e)}
            aria-label={`${e.sonando ? 'Pausar' : 'Escuchar'} la entrevista`}
            className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-acento text-blanco hover:bg-acento-hover"
          >
            {e.cargando ? (
              <IconoCargando tamano={20} />
            ) : e.sonando ? (
              <IconoPausa tamano={20} />
            ) : (
              <IconoPlay tamano={20} />
            )}
          </button>
          <span className="flex w-[300px] min-w-0 shrink-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.1em] text-vivo-claro uppercase">
              <span aria-hidden className={`size-1.5 bg-vivo ${e.sonando ? '' : 'opacity-40'}`} />
              {e.sonando ? 'Sonando' : 'En pausa'}
            </span>
            <Link
              href={enlaceDe(e.slug)}
              className="truncate text-[15px] font-bold text-blanco no-underline hover:text-vivo-claro"
            >
              {e.titulo}
            </Link>
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-3 text-xs text-oscuro-2 tabular-nums">
            <span className="w-11 text-right">{reloj(e.actual)}</span>
            <input
              type="range"
              min={0}
              max={e.duracion || 1}
              step={1}
              value={e.actual}
              disabled={!lista}
              onChange={(ev) => buscar(Number(ev.target.value))}
              aria-label="Avance de la entrevista"
              aria-valuetext={`${reloj(e.actual)} de ${reloj(e.duracion)}`}
              className="avance h-1 flex-1 cursor-pointer appearance-none disabled:cursor-default"
              style={{
                background: `linear-gradient(to right, var(--color-vivo) ${lista ? (e.actual / e.duracion) * 100 : 0}%, var(--color-oscuro-linea) 0)`,
              }}
            />
            <span className="w-11">{lista ? reloj(e.duracion) : '--:--'}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              className={pastilla}
              disabled={!lista}
              onClick={() => buscar(e.actual - 15)}
              aria-label="Volver 15 segundos"
            >
              −15 s
            </button>
            <button
              type="button"
              className={pastilla}
              onClick={cambiarVelocidad}
              aria-label={`Cambiar la velocidad (va a ${String(velocidad).replace('.', ',')})`}
            >
              {comoVelocidad(velocidad)}
            </button>
            <button
              type="button"
              className={pastilla}
              disabled={!lista}
              onClick={() => buscar(e.actual + 15)}
              aria-label="Adelantar 15 segundos"
            >
              +15 s
            </button>
          </span>
          <button
            type="button"
            onClick={alternar}
            aria-label="Dejar la entrevista y escuchar la radio en vivo"
            className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-blanco/10 px-3 text-[13px] font-bold text-blanco hover:bg-blanco/20"
          >
            <span aria-hidden className="size-1.5 bg-vivo" />
            Volver al vivo
          </button>
        </div>
        {e.error && (
          <p role="alert" className="contenedor m-0 pb-2 text-[13px] text-vivo-claro">
            No pudimos cargar el audio. Probá de nuevo en un rato.
          </p>
        )}
      </section>
    </>
  )
}

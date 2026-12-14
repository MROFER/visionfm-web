'use client'

import Link from 'next/link'

import { reloj } from '../../lib/formato'
import { IconoCargando, IconoCerrar, IconoPausa, IconoPlay } from '../ui/iconos'
import { useRadio } from './Radio'

/**
 * La entrevista cargada, en una barra flotante abajo, en todo el sitio (boceto del 13/12/2026, estilo
 * Spotify): una tarjeta oscura con esquinas redondeadas que no llega a los bordes. Se ve mientras haya una
 * entrevista cargada, suene o esté en pausa. La radio en vivo se sigue manejando desde el encabezado.
 *
 * - Celular y tablet: foto del programa, título y programa, y el play a la derecha; el avance es una línea
 *   finita abajo de todo.
 * - Web: vidrio oscuro con un borde por el que gira una luz. Arriba, el título y −15 s, velocidad, +15 s y el
 *   play; abajo, el avance, alineado con el título y con el borde de abajo de la foto.
 *
 * La cruz corta la entrevista y saca la barra (14/12/2026). Mientras se ve el reproductor grande de la misma
 * entrevista (la destacada o el encabezado de su página), la barra se baja y se esconde: no van los dos a la
 * vez. El lugar que le deja al pie queda, así la página no salta al aparecer y desaparecer.
 */
export function MiniReproductor() {
  const { entrevista } = useRadio()
  if (!entrevista) return null
  return (
    <>
      {/* Lugar para la barra, así no tapa el pie */}
      <div aria-hidden className="h-[76px] lg:h-[104px]" />
      <BarraCelular />
      <BarraWeb />
    </>
  )
}

const enlaceDe = (slug?: string) => (slug ? `/radio/entrevistas/${slug}` : '/radio/entrevistas')
const comoVelocidad = (v: number) => `${String(v).replace('.', ',')}×`
const sombra = 'shadow-[0_8px_28px_rgba(19,22,29,0.35)]'
const vaiven = 'transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none'
const escondida = 'pointer-events-none translate-y-[calc(100%+24px)] opacity-0'

function BotonCerrar({ className, tamano }: { className: string; tamano: number }) {
  const { cerrarEntrevista } = useRadio()
  return (
    <button
      type="button"
      onClick={cerrarEntrevista}
      aria-label="Cerrar el reproductor"
      title="Cerrar"
      className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full ${className}`}
    >
      <IconoCerrar tamano={tamano} />
    </button>
  )
}

function Miniatura({ imagen, className }: { imagen?: string; className: string }) {
  return imagen ? (
    // Ya viene la versión chica de Medios: no hace falta next/image
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imagen} alt="" className={`shrink-0 rounded-[4px] object-cover ${className}`} />
  ) : (
    <span aria-hidden className={`shrink-0 rounded-[4px] bg-oscuro-linea ${className}`} />
  )
}

function BotonPlay({ className, tamano }: { className: string; tamano: number }) {
  const { entrevista: e, reproducirEntrevista } = useRadio()
  if (!e) return null
  return (
    <button
      type="button"
      onClick={() => reproducirEntrevista(e)}
      aria-label={`${e.sonando ? 'Pausar' : 'Escuchar'} la entrevista`}
      className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full ${className}`}
    >
      {e.cargando ? (
        <IconoCargando tamano={tamano} />
      ) : e.sonando ? (
        <IconoPausa tamano={tamano} />
      ) : (
        <IconoPlay tamano={tamano} />
      )}
    </button>
  )
}

function Datos({ grande = false }: { grande?: boolean }) {
  const { entrevista: e } = useRadio()
  if (!e) return null
  return (
    <span className="flex min-w-0 flex-col">
      <Link
        href={enlaceDe(e.slug)}
        className={`truncate font-bold text-blanco no-underline hover:underline ${grande ? 'text-[15px]' : 'text-sm'}`}
      >
        {e.titulo}
      </Link>
      <span className={`truncate text-oscuro-2 ${grande ? 'text-[13px]' : 'text-xs'}`}>
        {e.programa ?? 'Visión FM 96.5'}
      </span>
    </span>
  )
}

function BarraCelular() {
  const { entrevista: e, grandeAVista } = useRadio()
  if (!e) return null
  const avance = e.duracion ? Math.min(100, (e.actual / e.duracion) * 100) : 0
  return (
    <section
      aria-label="Reproductor de entrevistas"
      aria-hidden={grandeAVista || undefined}
      inert={grandeAVista}
      className={`fixed inset-x-2 bottom-2 z-40 overflow-hidden rounded-[10px] bg-tinta text-blanco lg:hidden ${sombra} ${vaiven} ${grandeAVista ? escondida : ''}`}
    >
      <div className="flex items-center gap-3 py-2 pr-2 pl-2">
        <Miniatura imagen={e.imagen} className="size-11" />
        <span className="min-w-0 flex-1">
          <Datos />
        </span>
        <BotonPlay tamano={22} className="size-11 text-blanco" />
        <BotonCerrar tamano={18} className="-ml-1 size-9 text-oscuro-2 hover:text-blanco" />
      </div>
      <span
        aria-hidden
        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-oscuro-linea"
      >
        <span className="block h-full rounded-full bg-blanco" style={{ width: `${avance}%` }} />
      </span>
    </section>
  )
}

function BarraWeb() {
  const { entrevista: e, buscar, velocidad, cambiarVelocidad, grandeAVista } = useRadio()
  if (!e) return null
  const lista = e.duracion > 0
  const chico =
    'h-8 cursor-pointer rounded-full px-2.5 text-[13px] font-bold text-oscuro-1 tabular-nums hover:bg-blanco/10 hover:text-blanco disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent'
  return (
    <section
      aria-label="Reproductor de entrevistas"
      aria-hidden={grandeAVista || undefined}
      inert={grandeAVista}
      className={`barra-vidrio fixed backdrop-blur-2xl backdrop-saturate-150 bottom-4 left-1/2 z-40 hidden w-[min(1240px,calc(100%-48px))] -translate-x-1/2 rounded-[14px] text-blanco lg:block ${vaiven} ${grandeAVista ? escondida : ''}`}
    >
      {/* La foto ocupa el alto; a su lado, arriba el título y los botones, abajo el avance, que arranca donde
          arranca el título y termina a la altura del borde de abajo de la foto */}
      <div className="relative grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 p-3">
        <Miniatura imagen={e.imagen} className="row-span-2 size-16 self-center" />
        <div className="flex min-w-0 items-center justify-between gap-6">
          <Datos grande />
          <span className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              className={chico}
              disabled={!lista}
              onClick={() => buscar(e.actual - 15)}
              aria-label="Volver 15 segundos"
            >
              −15 s
            </button>
            <button
              type="button"
              className={chico}
              onClick={cambiarVelocidad}
              aria-label={`Cambiar la velocidad (va a ${String(velocidad).replace('.', ',')})`}
            >
              {comoVelocidad(velocidad)}
            </button>
            <button
              type="button"
              className={chico}
              disabled={!lista}
              onClick={() => buscar(e.actual + 15)}
              aria-label="Adelantar 15 segundos"
            >
              +15 s
            </button>
            <BotonPlay tamano={18} className="ml-2 size-10 bg-blanco text-tinta hover:scale-105" />
            <BotonCerrar tamano={16} className="ml-1 size-8 text-oscuro-1 hover:bg-blanco/10 hover:text-blanco" />
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-3 self-end text-xs text-oscuro-2 tabular-nums">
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
            className="avance blanca h-1 flex-1 cursor-pointer appearance-none rounded-full disabled:cursor-default"
            style={{
              background: `linear-gradient(to right, var(--color-blanco) ${lista ? (e.actual / e.duracion) * 100 : 0}%, rgb(255 255 255 / 0.18) 0)`,
            }}
          />
          <span className="whitespace-nowrap">
            {reloj(e.actual)} / {lista ? reloj(e.duracion) : '--:--'}
          </span>
        </div>
      </div>
      {e.error && (
        <p role="alert" className="relative m-0 px-4 pb-2 text-[13px] text-vivo-claro">
          No pudimos cargar el audio. Probá de nuevo en un rato.
        </p>
      )}
    </section>
  )
}

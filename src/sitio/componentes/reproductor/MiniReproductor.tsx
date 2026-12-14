'use client'

import Link from 'next/link'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

import { reloj } from '../../lib/formato'
import { CONSOLA } from '../radio/consola/geometria'
import { useRadio } from './Radio'
import { CAJA_DIBUJO, CAJA_TAPA, CONTORNO_TAPA } from './tapa'

/**
 * La entrevista cargada, en una barra flotante abajo, en todo el sitio (bocetos del 13 y el 14/12/2026). Se
 * ve mientras haya una entrevista cargada, suene o esté en pausa. La radio en vivo se sigue manejando desde
 * el encabezado.
 *
 * - Fondo gris perla, como la placa de la consola, con tonos (no un color liso).
 * - A la derecha, la tapa naranja de la consola sin la placa blanca. Se pasa de la barra arriba, a la derecha y
 *   abajo, como la consola se pasa de su sección: 24 px en web y 12 px en el celular. Lleva el play y, donde la
 *   consola tiene los botones, el tiempo escuchado.
 * - Alrededor de la barra y la tapa juntas, una cinta de luz de colores que gira sin parar.
 * - El avance es naranja con el brillo del riel de la consola. En web, arriba van −15 s, velocidad y +15 s,
 *   en pastillas que terminan donde termina el avance. En el celular no entran y no van.
 * - La cruz de la esquina de arriba a la izquierda corta la entrevista y saca la barra.
 *
 * Mientras se ve el reproductor grande de la misma entrevista (la destacada o el encabezado de su página),
 * la barra se baja y se esconde: no van los dos a la vez. El lugar que le deja al pie queda, así la página
 * no salta al aparecer y desaparecer.
 */
export function MiniReproductor() {
  const { entrevista } = useRadio()
  if (!entrevista) return null
  return (
    <>
      {/* Lugar para la barra y lo que sale la tapa, así no tapa el pie */}
      <div aria-hidden className="h-[104px] lg:h-[152px]" />
      <Barra medidas={CELULAR} className="inset-x-4 bottom-5 lg:hidden" />
      <Barra
        medidas={WEB}
        className="bottom-7 left-1/2 hidden w-[min(1240px,calc(100%-96px))] -translate-x-1/2 lg:block"
      />
    </>
  )
}

type Medidas = {
  web: boolean
  /** Alto de la barra. */
  alto: number
  /** Cuánto se pasa la tapa de la barra, arriba, a la derecha y abajo. */
  sale: number
  radio: number
  /** Aire entre el avance (y las pastillas) y la tapa. */
  aire: number
  /** Letra del tiempo en la tapa y cuánto crece su pastilla, en unidades del dibujo de la consola. */
  letraTiempo: number
  crecePastilla: number
}

const WEB: Medidas = {
  web: true,
  alto: 88,
  sale: 24,
  radio: 14,
  aire: 14,
  letraTiempo: 62,
  crecePastilla: 14,
}
const CELULAR: Medidas = {
  web: false,
  alto: 64,
  sale: 12,
  radio: 12,
  aire: 10,
  letraTiempo: 82,
  crecePastilla: 24,
}

/** Lo que mide la tapa en px para una barra de esas medidas. */
function tapaDe(m: Medidas) {
  const alto = m.alto + 2 * m.sale
  const escala = alto / CAJA_TAPA.alto
  return { alto, ancho: CAJA_TAPA.ancho * escala, escala }
}

const enlaceDe = (slug?: string) => (slug ? `/radio/entrevistas/${slug}` : '/radio/entrevistas')
const comoVelocidad = (v: number) => `${String(v).replace('.', ',')}×`
const vaiven = 'transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none'
const escondida = 'pointer-events-none translate-y-[calc(100%+40px)] opacity-0'

function Barra({ medidas: m, className }: { medidas: Medidas; className: string }) {
  const { entrevista: e, grandeAVista, cerrarEntrevista } = useRadio()
  const barra = useRef<HTMLElement>(null)
  const [ancho, setAncho] = useState(0)
  useLayoutEffect(() => {
    const el = barra.current
    if (!el) return
    const medir = () => setAncho(el.clientWidth)
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    return () => observador.disconnect()
  }, [])
  if (!e) return null
  const tapa = tapaDe(m)
  return (
    <section
      ref={barra}
      aria-label="Reproductor de entrevistas"
      aria-hidden={grandeAVista || undefined}
      inert={grandeAVista}
      className={`fixed z-40 text-tinta ${vaiven} ${grandeAVista ? escondida : ''} ${className}`}
      style={{ height: m.alto }}
    >
      {ancho > 0 && <Luz medidas={m} ancho={ancho} difusa />}
      <div aria-hidden className="barra-perla absolute inset-0" style={{ borderRadius: m.radio }} />

      <div
        className={`relative grid h-full ${m.web ? 'grid-cols-[64px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_16px] gap-x-4 gap-y-1.5 p-3' : 'grid-cols-[44px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_10px] gap-x-2.5 gap-y-1 p-2.5'}`}
        style={{ paddingRight: tapa.ancho - m.sale + m.aire }}
      >
        <Miniatura
          imagen={e.imagen}
          className={m.web ? 'row-span-2 size-16' : 'row-span-2 size-11'}
        />
        <div className="flex min-w-0 items-center justify-between gap-6 self-end">
          <Datos web={m.web} />
          {m.web && <Pastillas />}
        </div>
        <Avance />
      </div>

      <Tapa medidas={m} />
      {ancho > 0 && <Luz medidas={m} ancho={ancho} />}

      <button
        type="button"
        onClick={cerrarEntrevista}
        aria-label="Cerrar el reproductor"
        title="Cerrar"
        className="absolute -top-2.5 -left-2.5 flex size-6 cursor-pointer items-center justify-center rounded-full border border-blanco/35 bg-tinta text-blanco shadow-[0_2px_8px_rgb(0_0_0/0.3)] hover:bg-acento"
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          aria-hidden
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <path d="M1 1l8 8M9 1l-8 8" />
        </svg>
      </button>

      {e.error && (
        <p
          role="alert"
          className="absolute bottom-full left-0 m-0 mb-2 rounded-full bg-tinta px-3 py-1 text-[13px] text-vivo-claro"
        >
          No pudimos cargar el audio. Probá de nuevo en un rato.
        </p>
      )}
    </section>
  )
}

function Miniatura({ imagen, className }: { imagen?: string; className: string }) {
  return imagen ? (
    // Ya viene la versión chica de Medios: no hace falta next/image
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imagen}
      alt=""
      className={`shrink-0 self-center rounded-[4px] object-cover ${className}`}
    />
  ) : (
    <span aria-hidden className={`shrink-0 self-center rounded-[4px] bg-linea ${className}`} />
  )
}

function Datos({ web }: { web: boolean }) {
  const { entrevista: e } = useRadio()
  if (!e) return null
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <TituloQuePasa
        href={enlaceDe(e.slug)}
        className={`font-bold text-tinta no-underline hover:underline ${web ? 'text-[15px]' : 'text-sm'}`}
      >
        {e.titulo}
      </TituloQuePasa>
      <span className={`truncate text-[#6E6A66] ${web ? 'text-[13px]' : 'text-xs'}`}>
        {e.programa ?? 'Visión FM 96.5'}
      </span>
    </span>
  )
}

/**
 * El título en un renglón. Si no entra, se desliza hasta el final, espera y vuelve, como en Spotify; con
 * menos movimiento pedido, queda cortado con puntos suspensivos.
 */
function TituloQuePasa({
  href,
  className,
  children,
}: {
  href: string
  className: string
  children: string
}) {
  const caja = useRef<HTMLSpanElement>(null)
  const texto = useRef<HTMLAnchorElement>(null)
  const [corrida, setCorrida] = useState(0)
  useLayoutEffect(() => {
    const c = caja.current
    const t = texto.current
    if (!c || !t) return
    const medir = () => setCorrida(Math.max(0, Math.ceil(t.scrollWidth - c.clientWidth)))
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(c)
    return () => observador.disconnect()
  }, [children])
  const pasa = corrida > 0
  return (
    <span
      ref={caja}
      className={`block min-w-0 overflow-hidden whitespace-nowrap ${pasa ? 'motion-safe:[mask-image:linear-gradient(90deg,#000_calc(100%-16px),transparent)]' : ''}`}
    >
      <Link
        ref={texto}
        href={href}
        title={children}
        className={`${pasa ? 'titulo-que-pasa inline-block motion-reduce:block motion-reduce:truncate' : 'block truncate'} ${className}`}
        style={
          pasa
            ? ({
                '--corrida': `-${corrida + 16}px`,
                // Unos 30 px por segundo, más las esperas
                '--duracion-corrida': `${Math.max(8, (corrida + 16) / 30 / 0.44 + 3)}s`,
              } as CSSProperties)
            : undefined
        }
      >
        {children}
      </Link>
    </span>
  )
}

/** −15 s, velocidad y +15 s (solo en web): tres pastillas iguales de alto, 8 px entre una y otra. */
function Pastillas() {
  const { entrevista: e, buscar, velocidad, cambiarVelocidad } = useRadio()
  if (!e) return null
  const lista = e.duracion > 0
  const pastilla =
    'flex h-[30px] cursor-pointer items-center justify-center rounded-full border border-tinta/15 bg-blanco/70 text-[13px] font-bold text-tinta tabular-nums hover:border-tinta/30 hover:bg-blanco disabled:cursor-default disabled:opacity-40 disabled:hover:border-tinta/15 disabled:hover:bg-blanco/70'
  return (
    <span className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        className={`${pastilla} w-[62px]`}
        disabled={!lista}
        onClick={() => buscar(e.actual - 15)}
        aria-label="Volver 15 segundos"
      >
        −15 s
      </button>
      <button
        type="button"
        className={`${pastilla} w-[44px]`}
        onClick={cambiarVelocidad}
        aria-label={`Cambiar la velocidad (va a ${String(velocidad).replace('.', ',')})`}
      >
        {comoVelocidad(velocidad)}
      </button>
      <button
        type="button"
        className={`${pastilla} w-[62px]`}
        disabled={!lista}
        onClick={() => buscar(e.actual + 15)}
        aria-label="Adelantar 15 segundos"
      >
        +15 s
      </button>
    </span>
  )
}

/** El avance, naranja con el brillo del riel de la consola. Se arrastra o se toca para saltar. */
function Avance() {
  const { entrevista: e, buscar } = useRadio()
  if (!e) return null
  const lista = e.duracion > 0
  const hecho = `${lista ? Math.min(100, (e.actual / e.duracion) * 100) : 0}%`
  return (
    <div className="relative h-4 min-w-0 self-start">
      <span aria-hidden className="absolute inset-x-0 top-1.5 h-1 rounded-full bg-tinta/12" />
      <span
        aria-hidden
        className="absolute top-0 left-0 h-4 rounded-full bg-[#F9530A] opacity-[.16] blur-[6px]"
        style={{ width: hecho }}
      />
      <span
        aria-hidden
        className="absolute top-1 left-0 h-2 rounded-full bg-[#F9530A] opacity-[.42] blur-[3px]"
        style={{ width: hecho }}
      />
      <span
        aria-hidden
        className="absolute top-1.5 left-0 h-1 rounded-full bg-[#F4601F]"
        style={{ width: hecho }}
      />
      <span
        aria-hidden
        className="absolute top-[7px] left-0 h-0.5 rounded-full bg-[#FFA36E] blur-[.5px]"
        style={{ width: hecho }}
      />
      <span aria-hidden className="absolute top-2 size-0" style={{ left: hecho }}>
        <span className="absolute -top-[13px] -left-[13px] size-[26px] rounded-full bg-[#F9530A] opacity-40 blur-[4px]" />
        <span className="absolute -top-[7px] -left-[7px] size-[14px] rounded-full bg-[radial-gradient(circle_at_38%_34%,#FFB27A,#FC8A42_55%,#F0621E)] shadow-[0_1px_2px_rgb(138_44_4/0.4)]" />
        <span className="absolute -top-[2.5px] -left-[2.5px] size-[5px] rounded-full bg-[radial-gradient(circle_at_42%_38%,#FFFBF2,#FEF0D6_70%,#FCD9A8)]" />
      </span>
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
        className="absolute inset-x-0 -top-1 h-6 w-full cursor-pointer opacity-0 disabled:cursor-default"
      />
    </div>
  )
}

/** La tapa naranja: la capa de arriba de la consola, con el play y el tiempo escuchado encima. */
function Tapa({ medidas: m }: { medidas: Medidas }) {
  const { entrevista: e, reproducirEntrevista } = useRadio()
  if (!e) return null
  const t = tapaDe(m)
  const { play, botones } = CONSOLA
  const r = play.rBoton
  const pct = (v: number, desde: number, total: number) => `${((v - desde) / total) * 100}%`
  const pastilla = {
    x: botones[0].x,
    y: botones[0].y - m.crecePastilla,
    ancho: botones[2].x + botones[2].ancho - botones[0].x,
    alto: botones[0].alto + 2 * m.crecePastilla,
  }
  return (
    <div
      className="pointer-events-none absolute"
      style={{ right: -m.sale, top: -m.sale, width: t.ancho, height: t.alto }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- dibujo fijo de la consola, en SVG */}
      <img
        src="/radio/consola-arriba.svg"
        alt=""
        draggable={false}
        decoding="async"
        className="absolute max-w-none drop-shadow-[0_8px_18px_rgb(19_22_29/0.3)]"
        style={{
          left: -(CAJA_TAPA.x - CAJA_DIBUJO.x) * t.escala,
          top: -(CAJA_TAPA.y - CAJA_DIBUJO.y) * t.escala,
          width: CAJA_DIBUJO.ancho * t.escala,
          height: CAJA_DIBUJO.alto * t.escala,
        }}
      />
      <svg
        viewBox={`${CAJA_TAPA.x} ${CAJA_TAPA.y} ${CAJA_TAPA.ancho} ${CAJA_TAPA.alto}`}
        aria-hidden
        className="absolute inset-0 size-full overflow-visible"
      >
        <g className={e.cargando ? 'motion-safe:animate-pulse' : ''}>
          {e.sonando ? (
            <>
              {play.pausa.map((b) => (
                <rect
                  key={`s${b.x}`}
                  x={b.x}
                  y={b.y}
                  width={b.ancho}
                  height={b.alto}
                  rx={b.radio}
                  fill="#8a2a03"
                  opacity={0.32}
                  transform="translate(1 4)"
                />
              ))}
              {play.pausa.map((b) => (
                <rect
                  key={b.x}
                  x={b.x}
                  y={b.y}
                  width={b.ancho}
                  height={b.alto}
                  rx={b.radio}
                  fill="#FFF3EC"
                  fillOpacity={0.97}
                  stroke="#fff"
                  strokeOpacity={0.9}
                />
              ))}
            </>
          ) : (
            <>
              <path d={play.triangulo} fill="#8a2a03" opacity={0.32} transform="translate(1 4)" />
              <path
                d={play.triangulo}
                fill="#FFF3EC"
                fillOpacity={0.97}
                stroke="#fff"
                strokeOpacity={0.9}
              />
            </>
          )}
        </g>
        <rect
          x={pastilla.x}
          y={pastilla.y}
          width={pastilla.ancho}
          height={pastilla.alto}
          rx={pastilla.alto / 2}
          fill="#ECDCC3"
          fillOpacity={0.32}
          stroke="#FFE9DA"
          strokeOpacity={0.7}
          strokeWidth={3}
        />
        <text
          x={pastilla.x + pastilla.ancho / 2}
          y={pastilla.y + pastilla.alto / 2 + m.letraTiempo * 0.36}
          textAnchor="middle"
          fontSize={m.letraTiempo}
          fontWeight={600}
          fill="#7E4122"
          className="font-[family-name:var(--fuente-entrevista)] tabular-nums"
        >
          {reloj(e.actual)}
        </text>
      </svg>
      <button
        type="button"
        onClick={() => reproducirEntrevista(e)}
        aria-label={`${e.sonando ? 'Pausar' : 'Escuchar'} la entrevista`}
        className="pointer-events-auto absolute cursor-pointer rounded-full hover:bg-blanco/10 active:bg-[#6a1c00]/10"
        style={{
          left: pct(play.c[0] - r, CAJA_TAPA.x, CAJA_TAPA.ancho),
          top: pct(play.c[1] - r, CAJA_TAPA.y, CAJA_TAPA.alto),
          width: pct(2 * r, 0, CAJA_TAPA.ancho),
          height: pct(2 * r, 0, CAJA_TAPA.alto),
        }}
      ></button>
    </div>
  )
}

/**
 * La cinta de luz: un solo contorno alrededor de la barra y la tapa. Una capa con los colores que giran,
 * recortada por una máscara con la forma (el borde de las dos, sin lo de adentro). `difusa` es el brillo
 * de abajo, borroso; la otra es la línea nítida de arriba.
 */
function Luz({
  medidas: m,
  ancho,
  difusa = false,
}: {
  medidas: Medidas
  ancho: number
  difusa?: boolean
}) {
  const t = tapaDe(m)
  const margen = 14
  const caja = { ancho: ancho + m.sale + 2 * margen, alto: m.alto + 2 * m.sale + 2 * margen }
  const barra = { x: margen, y: m.sale + margen }
  const enTapa = `translate(${barra.x + ancho + m.sale - t.ancho - CAJA_TAPA.x * t.escala} ${margen - CAJA_TAPA.y * t.escala}) scale(${t.escala})`
  const grosor = m.web ? 5 : 4
  // Máscara por alfa (anda en todos los navegadores): el rectángulo blanco se ve solo por el borde
  const forma = `<svg xmlns="http://www.w3.org/2000/svg" width="${caja.ancho}" height="${caja.alto}"><defs><mask id="m"><g fill="none" stroke="#fff" stroke-width="${grosor}" stroke-linejoin="round"><rect x="${barra.x}" y="${barra.y}" width="${ancho}" height="${m.alto}" rx="${m.radio}"/><path transform="${enTapa}" vector-effect="non-scaling-stroke" d="${CONTORNO_TAPA}"/></g><g fill="#000"><rect x="${barra.x}" y="${barra.y}" width="${ancho}" height="${m.alto}" rx="${m.radio}"/><path transform="${enTapa}" d="${CONTORNO_TAPA}"/></g></mask></defs><rect width="100%" height="100%" fill="#fff" mask="url(#m)"/></svg>`
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(forma)}")`
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute ${difusa ? 'opacity-55 blur-[10px]' : ''}`}
      style={{ left: -margen, top: -(m.sale + margen), width: caja.ancho, height: caja.alto }}
    >
      <div
        className="luz-barra absolute inset-0"
        style={{
          maskImage: url,
          WebkitMaskImage: url,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      />
    </div>
  )
}

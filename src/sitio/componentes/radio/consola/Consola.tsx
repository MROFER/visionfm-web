'use client'

import {
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'

import { reloj } from '../../../lib/formato'
import { useRadio } from '../../reproductor/Radio'
import { CONSOLA } from './geometria'

// GUARDADA (14/12/2026): hoy no se usa; ver EntrevistaConConsola.tsx.
//
// La consola del reproductor de entrevistas en web (diseño aprobado el 13/12/2026, mapa de partes en
// design/reproductor-entrevista). Las partes fijas son dos SVG en public/radio, dibujados una vez por el
// navegador; acá va lo que se mueve: el avance y el cursor entre las dos capas (así la sombra de la tapa
// les cae encima), los tiempos, el triángulo o la pausa, la marca y la bolita de la perilla y los botones.
// Todo suena con el audio de la radio (Radio.tsx), igual que el resto del sitio. Los dibujos van con
// carga diferida: en el celular la consola no se muestra y así no se bajan.

const { caja, riel, cursor, tiempos, play, perilla, botones } = CONSOLA
const NARANJA = '#F9530A'

// Ubicación en % de la caja, así todo escala con ella; tamaños en px del diseño por --e
const enX = (x: number) => `${((x - caja.x) / caja.ancho) * 100}%`
const enY = (y: number) => `${((y - caja.y) / caja.alto) * 100}%`
const deAncho = (w: number) => `${(w / caja.ancho) * 100}%`
const deAlto = (h: number) => `${(h / caja.alto) * 100}%`
const px = (unidades: number) => `calc(${+(unidades * CONSOLA.escala).toFixed(3)} * var(--e))`
/** px de la página (a 1240) → unidades del dibujo: los desenfoques y trazos del diseño se midieron en px. */
const u = (pxDePagina: number) => pxDePagina / CONSOLA.escala

/** Cuánto se angostan los números de los tiempos (en el diseño, entre 0,84 y 0,96). */
const ANGOSTO = 0.9

/** Del 00:00 al final del riel. */
const RECORRIDO = riel.largoTotal - riel.largoInicio

/** El punto del riel a esa fracción del recorrido: 0 es el 00:00 y 1 el tope del final. */
function puntoDelRiel(fraccion: number): [number, number] {
  const largo = Math.min(1, Math.max(0, fraccion)) * RECORRIDO
  const i = Math.min(riel.puntos.length - 2, Math.floor(largo / riel.paso))
  const desde = i * riel.paso
  const tramo = Math.min(RECORRIDO, desde + riel.paso) - desde
  const t = tramo > 0 ? Math.min(1, (largo - desde) / tramo) : 0
  const [a, b] = [riel.puntos[i], riel.puntos[i + 1]]
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

/** La fracción del recorrido más cercana a un punto: para tocar el riel o arrastrar el cursor. */
function fraccionMasCercana(x: number, y: number) {
  let mejor = { distancia: Infinity, largo: 0 }
  for (let i = 0; i < riel.puntos.length - 1; i++) {
    const [a, b] = [riel.puntos[i], riel.puntos[i + 1]]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const t = Math.max(
      0,
      Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)),
    )
    const distancia = (x - a[0] - dx * t) ** 2 + (y - a[1] - dy * t) ** 2
    if (distancia < mejor.distancia) {
      const desde = i * riel.paso
      mejor = { distancia, largo: desde + (Math.min(RECORRIDO, desde + riel.paso) - desde) * t }
    }
  }
  return mejor.largo / RECORRIDO
}

// Perilla del volumen: en cero la bolita va al comienzo de la escala y al máximo queda donde la puso el
// diseño. La marca de la cara gira lo mismo que la bolita.
const GIRO = perilla.hasta - perilla.desde
const separacion = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180)
function volumenDelAngulo(angulo: number) {
  if (angulo >= perilla.desde && angulo <= perilla.hasta) return (angulo - perilla.desde) / GIRO
  return separacion(angulo, perilla.hasta) < separacion(angulo, perilla.desde) ? 1 : 0
}
const TECLAS_VOLUMEN: Record<string, number> = {
  ArrowUp: 0.1,
  ArrowRight: 0.1,
  ArrowDown: -0.1,
  ArrowLeft: -0.1,
  PageUp: 0.2,
  PageDown: -0.2,
  Home: -1,
  End: 1,
}

/** 1,25 en vez de 1.25: la velocidad se escribe como en Uruguay. */
const comoVelocidad = (v: number) => `${String(v).replace('.', ',')}×`

export type EntrevistaEnConsola = {
  id: number
  /** "Entrevistado: tema", para la pantalla bloqueada y los auriculares. */
  titulo: string
  entrevistado: string
  slug: string
  programa?: string
  imagen?: string
  /** Ruta pública del audio, o null si todavía no tiene. */
  audio: string | null
  /** Segundos, mientras el navegador no sepa la duración del archivo. */
  duracion: number | null
}

export function Consola({
  entrevista,
  className = '',
  style,
}: {
  entrevista: EntrevistaEnConsola
  className?: string
  style?: CSSProperties
}) {
  const {
    entrevista: cargada,
    reproducirEntrevista,
    buscar,
    velocidad,
    cambiarVelocidad,
    volumen,
    cambiarVolumen,
  } = useRadio()
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const dibujo = useRef<SVGSVGElement>(null)
  const [arrastre, setArrastre] = useState<number | null>(null)
  const [girando, setGirando] = useState(false)
  const [avanceEnfocado, setAvanceEnfocado] = useState(false)

  const hayAudio = Boolean(entrevista.audio)
  const esta = cargada?.id === entrevista.id
  const sonando = esta && cargada.sonando
  const cargando = esta && cargada.cargando
  const duracion = (esta && cargada.duracion) || entrevista.duracion || 0
  // Adelantar, volver o arrastrar el cursor se puede cuando el navegador ya sabe la duración
  const lista = esta && Boolean(cargada.duracion)
  const transcurrido = arrastre !== null ? arrastre * duracion : esta ? cargada.actual : 0
  const fraccion = duracion ? Math.min(1, transcurrido / duracion) : 0
  const largo = fraccion * RECORRIDO
  const [cx, cy] = puntoDelRiel(fraccion)
  const anguloBolita = perilla.desde + volumen * GIRO
  const giroMarca = anguloBolita - perilla.hasta
  const bolita = [
    perilla.c[0] + perilla.rArco * Math.cos((anguloBolita * Math.PI) / 180),
    perilla.c[1] + perilla.rArco * Math.sin((anguloBolita * Math.PI) / 180),
  ]

  const escuchar = () => {
    if (!entrevista.audio) return
    reproducirEntrevista({
      id: entrevista.id,
      titulo: entrevista.titulo,
      src: entrevista.audio,
      slug: entrevista.slug,
      programa: entrevista.programa,
      imagen: entrevista.imagen,
    })
  }

  /** Del puntero a las unidades del dibujo. */
  const enUnidades = (e: { clientX: number; clientY: number }) => {
    const matriz = dibujo.current?.getScreenCTM()
    return matriz ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matriz.inverse()) : null
  }

  const tocarRiel = (e: PointerEvent<SVGGElement>) => {
    const p = enUnidades(e)
    if (!lista || e.button !== 0 || !p) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setArrastre(fraccionMasCercana(p.x, p.y))
  }
  const arrastrar = (e: PointerEvent<SVGGElement>) => {
    const p = enUnidades(e)
    if (arrastre !== null && p) setArrastre(fraccionMasCercana(p.x, p.y))
  }
  const soltar = () => {
    if (arrastre === null) return
    buscar(arrastre * duracion)
    setArrastre(null)
  }

  const girar = (e: PointerEvent<HTMLDivElement>) => {
    const p = enUnidades(e)
    if (!p) return
    const angulo = (Math.atan2(p.y - perilla.c[1], p.x - perilla.c[0]) * 180) / Math.PI
    const nuevo = Math.round(volumenDelAngulo(angulo) * 10) / 10
    if (nuevo !== volumen) cambiarVolumen(nuevo - volumen)
  }
  const teclaPerilla = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso = TECLAS_VOLUMEN[e.key]
    if (paso === undefined) return
    e.preventDefault()
    cambiarVolumen(paso)
  }

  const vista = `${caja.x} ${caja.y} ${caja.ancho} ${caja.alto}`
  const hp = riel.medioAncho + 0.8
  const avance = {
    strokeDasharray: `${largo} ${riel.largoTotal + 100}`,
    strokeDashoffset: -riel.largoInicio,
  }
  const letraTiempo = tiempos.transcurrido.alto / 0.7
  const centroBotones = (botones[0].x + botones[2].x + botones[2].ancho) / 2
  const r = play.rBoton

  return (
    <div
      role="group"
      aria-label="Reproductor de la entrevista"
      className={`pointer-events-none select-none ${className}`}
      style={style}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- dibujo fijo de la consola, en SVG */}
      <img
        src="/radio/consola-abajo.svg"
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full"
      />

      {/* Avance, tiempos y cursor: entre la placa blanca y la tapa */}
      <svg
        ref={dibujo}
        viewBox={vista}
        aria-hidden
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <filter id={`${id}-brillo`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={u(4)} />
          </filter>
          <filter id={`${id}-brillo-grande`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={u(8)} />
          </filter>
          <filter id={`${id}-suave`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={u(2.6)} />
          </filter>
          <filter id={`${id}-fino`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={u(1.1)} />
          </filter>
          <radialGradient id={`${id}-cursor`} cx=".38" cy=".34" r=".7">
            <stop offset="0" stopColor="#FFB27A" />
            <stop offset=".55" stopColor="#FC8A42" />
            <stop offset="1" stopColor="#F0621E" />
          </radialGradient>
          <radialGradient id={`${id}-centro`} cx=".42" cy=".38" r=".62">
            <stop offset="0" stopColor="#FFFBF2" />
            <stop offset=".7" stopColor="#FEF0D6" />
            <stop offset="1" stopColor="#FCD9A8" />
          </radialGradient>
        </defs>

        {largo > 0.5 && (
          <g fill="none" strokeLinecap="round">
            <path
              d={riel.d}
              {...avance}
              stroke={NARANJA}
              strokeWidth={2 * hp + 26}
              opacity={0.16}
              filter={`url(#${id}-brillo-grande)`}
            />
            <path
              d={riel.d}
              {...avance}
              stroke={NARANJA}
              strokeWidth={2 * hp + 8}
              opacity={0.42}
              filter={`url(#${id}-brillo)`}
            />
            <path d={riel.d} {...avance} stroke="#F4601F" strokeWidth={2 * hp} />
            <path
              d={riel.d}
              {...avance}
              stroke="#FFA36E"
              strokeWidth={hp * 0.95}
              filter={`url(#${id}-fino)`}
            />
            <path
              d={riel.d}
              {...avance}
              stroke="#FFD3B0"
              strokeOpacity={0.8}
              strokeWidth={hp * 0.28}
              transform={`translate(${u(-0.3)} ${u(-0.5)})`}
            />
          </g>
        )}

        {/* Los tiempos van apenas angostos, como en el diseño, y alineados a la derecha */}
        <g
          fill="#B5532F"
          fontSize={letraTiempo}
          fontWeight={500}
          textAnchor="end"
          className="font-[family-name:var(--fuente-entrevista)]"
        >
          <text
            transform={`translate(${tiempos.transcurrido.x} ${tiempos.transcurrido.y}) scale(${ANGOSTO} 1)`}
          >
            {reloj(transcurrido)}
          </text>
          <text
            transform={`translate(${tiempos.duracion.x} ${tiempos.duracion.y}) scale(${ANGOSTO} 1)`}
          >
            {duracion ? reloj(duracion) : '--:--'}
          </text>
        </g>

        <g
          onPointerDown={tocarRiel}
          onPointerMove={arrastrar}
          onPointerUp={soltar}
          onPointerCancel={() => setArrastre(null)}
          style={{
            touchAction: 'none',
            cursor: lista ? (arrastre !== null ? 'grabbing' : 'pointer') : 'default',
          }}
        >
          {/* Lo que se puede tocar del riel: más ancho que la línea */}
          <path
            d={riel.d}
            fill="none"
            stroke="transparent"
            strokeWidth={46}
            strokeLinecap="round"
            pointerEvents={lista ? 'stroke' : 'none'}
          />
          <g transform={`translate(${cx} ${cy})`} pointerEvents={lista ? 'visiblePainted' : 'none'}>
            {avanceEnfocado && (
              <circle r={cursor.r + 9} fill="none" stroke="#13161D" strokeWidth={u(3)} />
            )}
            <circle r={cursor.r + 9} fill={NARANJA} opacity={0.4} filter={`url(#${id}-brillo)`} />
            <circle
              cx={0.6}
              cy={2.2}
              r={cursor.r}
              fill="#8a2c04"
              opacity={0.25}
              filter={`url(#${id}-suave)`}
            />
            <circle r={cursor.r} fill={`url(#${id}-cursor)`} />
            <circle
              r={cursor.r - 0.6}
              fill="none"
              stroke="#FFD0A8"
              strokeOpacity={0.75}
              strokeWidth={u(0.8)}
            />
            <circle r={cursor.r2 + 2.5} fill="#FFE2B8" opacity={0.55} filter={`url(#${id}-fino)`} />
            <circle r={cursor.r2} fill={`url(#${id}-centro)`} />
          </g>
        </g>
      </svg>

      {/* eslint-disable-next-line @next/next/no-img-element -- dibujo fijo de la consola, en SVG */}
      <img
        src="/radio/consola-arriba.svg"
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full"
      />

      {/* La bolita de la escala y la marca de la perilla, que siguen al volumen */}
      <svg viewBox={vista} aria-hidden className="absolute inset-0 size-full overflow-visible">
        <defs>
          <filter id={`${id}-sombra-bolita`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={u(1.1)} />
          </filter>
          <radialGradient id={`${id}-oro`} cx=".38" cy=".34" r=".72">
            <stop offset="0" stopColor="#F6E3B2" />
            <stop offset=".3" stopColor="#D9B574" />
            <stop offset=".72" stopColor="#A67E46" />
            <stop offset="1" stopColor="#76552A" />
          </radialGradient>
        </defs>
        <circle
          cx={bolita[0] + 0.6}
          cy={bolita[1] + 1.6}
          r={perilla.rBolita}
          fill="#5a3010"
          opacity={0.35}
          filter={`url(#${id}-sombra-bolita)`}
        />
        <circle cx={bolita[0]} cy={bolita[1]} r={perilla.rBolita} fill={`url(#${id}-oro)`} />
        <g transform={`rotate(${giroMarca} ${perilla.c[0]} ${perilla.c[1]})`} strokeLinecap="round">
          <line
            x1={perilla.marca[0][0]}
            y1={perilla.marca[0][1]}
            x2={perilla.marca[1][0]}
            y2={perilla.marca[1][1]}
            stroke="#3E260C"
            strokeWidth={perilla.anchoMarca}
          />
          <line
            x1={perilla.marca[0][0] + 0.7}
            y1={perilla.marca[0][1] + 1}
            x2={perilla.marca[1][0] + 0.7}
            y2={perilla.marca[1][1] + 1}
            stroke="#FFF0C8"
            strokeOpacity={0.45}
            strokeWidth={perilla.anchoMarca * 0.3}
          />
        </g>
      </svg>

      {/* Play y pausa: el botón naranja del centro */}
      <button
        type="button"
        onClick={escuchar}
        disabled={!hayAudio}
        aria-label={`${sonando ? 'Pausar' : 'Escuchar'} la entrevista a ${entrevista.entrevistado}`}
        className="group pointer-events-auto absolute cursor-pointer rounded-full focus-visible:outline-tinta disabled:cursor-default"
        style={{
          left: enX(play.c[0] - r),
          top: enY(play.c[1] - r),
          width: deAncho(2 * r),
          height: deAlto(2 * r),
        }}
      >
        <svg
          viewBox={`${play.c[0] - r} ${play.c[1] - r} ${2 * r} ${2 * r}`}
          aria-hidden
          className="size-full overflow-visible"
        >
          <defs>
            <filter id={`${id}-sombra-play`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={u(2.6)} />
            </filter>
          </defs>
          {hayAudio && (
            <>
              <circle
                cx={play.c[0]}
                cy={play.c[1]}
                r={r}
                fill="#fff"
                className="opacity-0 transition-opacity group-hover:opacity-[.08]"
              />
              <circle
                cx={play.c[0]}
                cy={play.c[1]}
                r={r}
                fill="#6a1c00"
                className="opacity-0 group-active:opacity-[.12]"
              />
            </>
          )}
          <g
            className={`transition-transform group-active:translate-y-[3px] ${hayAudio ? '' : 'opacity-50'} ${
              cargando ? 'motion-safe:animate-pulse' : ''
            }`}
          >
            {sonando ? (
              <>
                <g
                  fill="#8a2a03"
                  opacity={0.32}
                  transform={`translate(${u(0.6)} ${u(1.8)})`}
                  filter={`url(#${id}-sombra-play)`}
                >
                  {play.pausa.map((b) => (
                    <rect key={b.x} x={b.x} y={b.y} width={b.ancho} height={b.alto} rx={b.radio} />
                  ))}
                </g>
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
                    strokeWidth={u(0.7)}
                  />
                ))}
              </>
            ) : (
              <>
                <path
                  d={play.triangulo}
                  fill="#8a2a03"
                  opacity={0.32}
                  transform={`translate(${u(0.6)} ${u(1.8)})`}
                  filter={`url(#${id}-sombra-play)`}
                />
                <path
                  d={play.triangulo}
                  fill="#FFF3EC"
                  fillOpacity={0.97}
                  stroke="#fff"
                  strokeOpacity={0.9}
                  strokeWidth={u(0.7)}
                />
              </>
            )}
          </g>
        </svg>
      </button>

      {/* −15 s, velocidad y +15 s */}
      <div
        className="absolute flex -translate-x-1/2"
        style={{
          left: enX(centroBotones),
          top: enY(botones[0].y),
          height: deAlto(botones[0].alto),
          gap: px(botones[1].x - botones[0].x - botones[0].ancho),
        }}
      >
        <Pastilla
          ancho={botones[0].ancho}
          onClick={() => cargada && buscar(cargada.actual - 15)}
          disabled={!lista}
          aria-label="Volver 15 segundos"
        >
          −15 s
        </Pastilla>
        <Pastilla
          ancho={botones[1].ancho}
          onClick={cambiarVelocidad}
          disabled={!hayAudio}
          aria-label={`Cambiar la velocidad (va a ${String(velocidad).replace('.', ',')})`}
        >
          {comoVelocidad(velocidad)}
        </Pastilla>
        <Pastilla
          ancho={botones[2].ancho}
          onClick={() => cargada && buscar(cargada.actual + 15)}
          disabled={!lista}
          aria-label="Adelantar 15 segundos"
        >
          +15 s
        </Pastilla>
      </div>

      {/* El avance para el teclado y los lectores de pantalla: el cursor del riel lo muestra */}
      <input
        type="range"
        min={0}
        max={Math.max(1, Math.round(duracion))}
        step={5}
        value={Math.round(transcurrido)}
        disabled={!lista}
        onChange={(e) => buscar(Number(e.target.value))}
        onFocus={(e) => setAvanceEnfocado(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => setAvanceEnfocado(false)}
        aria-label="Avance de la entrevista"
        aria-valuetext={`${reloj(transcurrido)} de ${duracion ? reloj(duracion) : '--:--'}`}
        className="sr-only"
      />

      {/* Perilla del volumen: se gira arrastrando o con las flechas */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Volumen"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(volumen * 100)}
        aria-valuetext={`${Math.round(volumen * 100)} %`}
        onKeyDown={teclaPerilla}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setGirando(true)
          girar(e)
        }}
        onPointerMove={(e) => girando && girar(e)}
        onPointerUp={() => setGirando(false)}
        onPointerCancel={() => setGirando(false)}
        className={`pointer-events-auto absolute touch-none rounded-full focus-visible:outline-tinta ${
          girando ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          left: enX(perilla.c[0] - perilla.rVidrio),
          top: enY(perilla.c[1] - perilla.rVidrio),
          width: deAncho(2 * perilla.rVidrio),
          height: deAlto(2 * perilla.rVidrio),
        }}
      />
    </div>
  )
}

/** Botón de vidrio de la tapa (C12 a C14): relleno claro, borde de luz y sombra suave debajo. */
function Pastilla({
  ancho,
  children,
  ...boton
}: { ancho: number; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...boton}
      className="group pointer-events-auto relative flex h-full cursor-pointer items-center justify-center rounded-full font-[family-name:var(--fuente-entrevista)] leading-none font-medium whitespace-nowrap text-[#7E4122] focus-visible:outline-tinta disabled:cursor-default"
      style={{
        minWidth: px(ancho),
        paddingInline: px(10),
        fontSize: px(botones[0].altoLetra / 0.7),
      }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-[#8a2c04]/18"
        style={{ transform: `translate(${px(0.4)}, ${px(2.4)})`, filter: `blur(${px(u(2.6))})` }}
      />
      <span
        aria-hidden
        className="absolute inset-0 rounded-full border-solid border-[#FFE9DA]/70 bg-[#ECDCC3]/32 transition-colors group-enabled:group-hover:bg-[#F4E6D0]/45"
        style={{ borderWidth: px(u(0.8)) }}
      />
      <span className="relative group-disabled:opacity-60">{children}</span>
    </button>
  )
}

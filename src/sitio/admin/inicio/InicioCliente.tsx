'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react'

import { Icono } from '../panel/Iconos'
import type { DatosInicio } from './datos'

type Punto = [number, number]

/** Curva suave que pasa por todos los puntos (Catmull-Rom), como en el boceto */
export function curva(p: Punto[]) {
  if (!p.length) return ''
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

const DIAS_FOTO = 'Foto de la última nota publicada'

export function InicioCliente({ datos }: { datos: DatosInicio }) {
  const [slide, setSlide] = useState(0)
  const [sinFoto, setSinFoto] = useState(false)
  // Si la foto falló antes de que la página respondiera, onError ya pasó: se revisa al montar
  const foto = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const img = foto.current
    if (img?.complete && img.naturalWidth === 0) setSinFoto(true)
  }, [])
  const puntos = useRef<(HTMLButtonElement | null)[]>([])
  const { pendientes, resueltasAyer, hoy, revision, clics } = datos

  const toque = useRef<{ x: number; y: number } | null>(null)

  const ir = (i: number, enfocar = true) => {
    const n = (i + 2) % 2
    setSlide(n)
    if (enfocar) puntos.current[n]?.focus()
  }
  // En el celular se pasa de destacado deslizando el dedo de costado
  const empezarToque = (e: TouchEvent) => {
    const t = e.touches[0]
    toque.current = t ? { x: t.clientX, y: t.clientY } : null
  }
  const terminarToque = (e: TouchEvent) => {
    const inicio = toque.current
    const t = e.changedTouches[0]
    toque.current = null
    if (!inicio || !t) return
    const dx = t.clientX - inicio.x
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(t.clientY - inicio.y)) return
    ir(slide + (dx < 0 ? 1 : -1), false)
  }
  const teclas = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      ir(slide + 1)
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      ir(slide - 1)
    }
  }

  return (
    <div className="ini">
      <div className="ini-escena">
        <h1 className="ini-titulo">Panel de control</h1>

        {/* Los dos destacados están siempre, uno encima del otro: así la pantalla toma el alto del más
            grande y no salta al cambiar */}
        <div className="ini-slides" onTouchStart={empezarToque} onTouchEnd={terminarToque}>
          <article
            className={`ini-slide${slide === 0 ? ' es-activa' : ''}`}
            id="ini-slide-0"
            role="tabpanel"
            aria-label="Pendientes de hoy"
            aria-hidden={slide !== 0}
            inert={slide !== 0}
          >
            <div className="ini-texto">
              <span className="ini-tag">Pendientes de hoy</span>
              <h2>{datos.titular}</h2>
              {resueltasAyer > 0 && (
                <span className="ini-dato">
                  <Icono nombre="check" />
                  Ayer resolviste {resueltasAyer}
                </span>
              )}
            </div>
            <div className="ini-visual ini-v-pend">
              <section className="ini-pend-tarjeta" aria-label="Lo que falta hacer hoy">
                {pendientes.length ? (
                  <ul className="ini-pend-lista">
                    {pendientes.map((p) => (
                      <li key={p.clave}>
                        <Link href={p.href} className="ini-pend">
                          <span className="ini-pend-ic">
                            <Icono nombre={p.icono} />
                          </span>
                          <span className="ini-pend-txt">
                            <b>{p.titulo}</b>
                            <small>{p.detalle}</small>
                          </span>
                          <Icono nombre="chev" className="mp-i ini-pend-ir" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="ini-pend-vacio">
                    <span className="ini-pend-ic">
                      <Icono nombre="check" />
                    </span>
                    Todo al día: no hay nada esperando.
                  </p>
                )}
              </section>
            </div>
          </article>
          <article
            className={`ini-slide${slide === 1 ? ' es-activa' : ''}`}
            id="ini-slide-1"
            role="tabpanel"
            aria-label="Hoy en el sitio"
            aria-hidden={slide !== 1}
            inert={slide !== 1}
          >
            <div className="ini-texto">
              <span className="ini-tag ini-tag-2">Hoy en el sitio</span>
              <h2>{hoy.titulo}</h2>
              <ul className="ini-hoy-lista">
                {hoy.lineas.map((l) => (
                  <li key={l.texto}>
                    <Icono nombre={l.icono === 'cine' ? 'ticket' : l.icono} />
                    {l.texto}
                  </li>
                ))}
              </ul>
            </div>
            {hoy.nota && (
              <div className="ini-visual ini-v-diario">
                <Link
                  href={hoy.nota.href}
                  className="ini-diario"
                  aria-label={`Abrir la nota ${hoy.nota.titulo}`}
                >
                  <span className="ini-hoja ini-hoja-atras" aria-hidden="true" />
                  <span className="ini-hoja">
                    <span className="ini-diario-cab">
                      <b>Visión FM</b>
                      <span>Noticias · {hoy.nota.fecha}</span>
                    </span>
                    <span className="ini-diario-tit">{hoy.nota.titulo}</span>
                    <span className="ini-diario-foto">
                      {hoy.nota.foto && !sinFoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          ref={foto}
                          src={hoy.nota.foto}
                          alt={DIAS_FOTO}
                          onError={() => setSinFoto(true)}
                        />
                      ) : (
                        <span className="ini-diario-sin-foto" />
                      )}
                    </span>
                    <span className="ini-diario-cols" aria-hidden="true">
                      {Array.from({ length: 8 }, (_, i) => (
                        <i key={i} />
                      ))}
                    </span>
                  </span>
                </Link>
                <span className="ini-caliente" style={{ left: '30%', top: '47%' }} tabIndex={0}>
                  <span className="ini-caliente-tip">{hoy.nota.publicada}</span>
                </span>
                {hoy.nota.seccion && (
                  <span className="ini-caliente" style={{ left: '70%', top: '58%' }} tabIndex={0}>
                    <span className="ini-caliente-tip">{hoy.nota.seccion}</span>
                  </span>
                )}
              </div>
            )}
          </article>
        </div>

        <div
          className="ini-puntos"
          role="tablist"
          aria-label="Destacados"
          aria-orientation="vertical"
        >
          {['Pendientes de hoy', 'Hoy en el sitio'].map((nombre, i) => (
            <button
              key={nombre}
              ref={(b) => {
                puntos.current[i] = b
              }}
              type="button"
              role="tab"
              aria-selected={slide === i}
              aria-controls={`ini-slide-${i}`}
              aria-label={nombre}
              tabIndex={slide === i ? 0 : -1}
              onClick={() => setSlide(i)}
              onKeyDown={teclas}
            />
          ))}
        </div>

        <div className="ini-fila-baja">
          {revision && <Revision {...revision} />}
          {clics && <Grafico {...clics} />}
        </div>
      </div>
    </div>
  )
}

function Revision({
  pendientes,
  espera,
  revisadasHoy,
  href,
}: NonNullable<DatosInicio['revision']>) {
  const total = pendientes + revisadasHoy
  const pct = total ? Math.round((revisadasHoy / total) * 100) : 100
  return (
    <section className="ini-flota" aria-labelledby="ini-t-revisar">
      <div className="ini-flota-cab">
        <span className="ini-flota-ic" aria-hidden="true">
          <Icono nombre="noticias" />
        </span>
        <div className="ini-flota-txt">
          <h2 id="ini-t-revisar">Notas para revisar</h2>
          <p>
            <Icono nombre="reloj" />
            {pendientes === 0 ? 'No hay ninguna esperando' : `La más vieja espera ${espera}`}
          </p>
        </div>
        <Link href={href} className="ini-flecha" aria-label="Ver las notas para revisar">
          <Icono nombre="diagonal" />
        </Link>
      </div>
      <div className="ini-flota-pie">
        <div className="ini-puntitos" aria-hidden="true">
          {Array.from({ length: 5 }, (_, g) => (
            <span className="ini-grupo" key={g}>
              {Array.from({ length: 20 }, (_, k) => (
                <i key={k} className={g * 20 + k < pct ? 'es-lleno' : undefined} />
              ))}
            </span>
          ))}
        </div>
        <p className="ini-porcentaje">
          <b>
            {pct}
            <small>%</small>
          </b>
          <small>
            {total ? `${revisadasHoy} de ${total} revisadas hoy` : 'Nada para revisar hoy'}
          </small>
        </p>
      </div>
    </section>
  )
}

function Grafico({ hoy, ayer, total, totalAyer }: NonNullable<DatosInicio['clics']>) {
  const W = 300
  const H = 96
  const px = 8
  const margen = 8
  const max = Math.max(4, ...ayer, ...hoy.map((v) => v ?? 0)) * 1.1
  const x = (i: number) => px + (i * (W - 2 * px)) / 11
  const y = (v: number) => H - margen - (v * (H - 2 * margen)) / max
  const ph: Punto[] = hoy.flatMap((v, i) => (v === null ? [] : [[x(i), y(v)] as Punto]))
  const pa: Punto[] = ayer.map((v, i) => [x(i), y(v)])
  const valores = hoy.map((v) => v ?? -1)
  const pico = valores.indexOf(Math.max(...valores))
  const marcas = ph.filter((_, i) => i % 3 === 1 || i === ph.length - 1)
  const desc = `Clics en anuncios cada dos horas: hoy ${total}, ayer ${totalAyer}.`

  return (
    <section className="ini-grafico" aria-labelledby="ini-t-clics">
      <p className="ini-grafico-num">{total}</p>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc}>
        <defs>
          <linearGradient id="ini-degradado" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ini-g-tope" />
            <stop offset="1" className="ini-g-base" />
          </linearGradient>
        </defs>
        {ph.length > 1 && (
          <path
            d={`${curva(ph)} L${ph.at(-1)![0].toFixed(1)} ${H} L${ph[0][0].toFixed(1)} ${H} Z`}
            fill="url(#ini-degradado)"
          />
        )}
        <path className="ini-g-ayer" d={curva(pa)} />
        {ph.length > 1 && <path className="ini-g-hoy" d={curva(ph)} />}
        {pico >= 0 && valores[pico] > 0 && (
          <line className="ini-g-guia" x1={x(pico)} x2={x(pico)} y1={0} y2={H} />
        )}
        {marcas.map(([cx, cy]) => (
          <circle key={cx} className="ini-g-punto" cx={cx} cy={cy} r={3.6} />
        ))}
      </svg>
      <p className="ini-grafico-label" id="ini-t-clics">
        Clics en anuncios
      </p>
      <p className="ini-leyenda">
        <span className="ini-l-hoy">Hoy</span>
        <span className="ini-l-ayer">Ayer</span>
      </p>
    </section>
  )
}

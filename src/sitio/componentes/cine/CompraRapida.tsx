'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { horaDeFuncion, nombreFormato, nombreIdioma } from '../../lib/cine'
import { hoyEnMontevideo } from '../../lib/fecha'

export type PeliculaCompra = {
  slug: string
  titulo: string
  funciones: { fechaHora: string; idioma: string; formato: string }[]
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

/** "2026-12-04" → "Viernes 4", u "Hoy, jueves 3" si es hoy. */
function nombreDelDia(dia: string, hoy: string) {
  const fecha = new Date(`${dia}T12:00:00Z`)
  const nombre = `${DIAS[fecha.getUTCDay()]} ${fecha.getUTCDate()}`
  return dia === hoy ? `Hoy, ${nombre}` : nombre.charAt(0).toUpperCase() + nombre.slice(1)
}
/** "2026-12-04" → "Vie 4/12" */
function diaCorto(dia: string) {
  const fecha = new Date(`${dia}T12:00:00Z`)
  return `${DIAS_CORTOS[fecha.getUTCDay()]} ${fecha.getUTCDate()}/${fecha.getUTCMonth() + 1}`
}

/**
 * Compra rápida (boceto aprobado el 3/12/2026): el botón de la cartelera abre una ventana flotante,
 * que arriba dice lo mismo que el botón ("Comprar entrada" en la película, 15/12/2026),
 * centrada en la compu y en el celular, para elegir película, día y función. Cada campo se habilita
 * cuando el anterior tiene valor, y "Elegir butacas" cuando están los tres. Se cierra con la ✕, tocando
 * afuera o con Esc. Solo ofrece funciones que todavía no empezaron.
 *
 * El botón va a la derecha de CARTELERA: borde de 2 px en tinta y el "+" en un bloque de acento con el
 * costado izquierdo cortado en diagonal. Mide 25 px de alto en el celular (con 28 px de título) y 44 en web,
 * así el borde de adentro coincide con las mayúsculas del título; la zona que se puede tocar es más alta.
 * En la película (`junto="pelicula"`, 16/12/2026), entre 1024 y 1279 px el título baja a 40 px para que
 * tráiler y funciones entren lado a lado, y el botón se achica con él (35 px de alto) para seguir calzando.
 *
 * Mientras no estén las pantallas de compra, "Elegir butacas" lleva a la página de la película, en el día
 * elegido. Después va a llevar al mapa de butacas de esa función.
 */
export function CompraRapida({
  peliculas,
  elegida: preelegida,
  etiqueta: textoBoton = 'Compra rápida',
  junto = 'cartelera',
}: {
  peliculas: PeliculaCompra[]
  /** En la página de una película: la ventana abre con esa película ya elegida (se puede cambiar) */
  elegida?: string
  /** Lo que dice el botón: "Compra rápida" en la cartelera, "Comprar entrada" en la película */
  etiqueta?: string
  /** El título que tiene al lado: CARTELERA, o los de la película (40 px entre 1024 y 1279 px) */
  junto?: 'cartelera' | 'pelicula'
}) {
  const p = junto === 'pelicula'
  const ventana = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const id = useId()
  const [slug, setSlug] = useState('')
  const [dia, setDia] = useState('')
  const [funcion, setFuncion] = useState('')
  // La hora se toma al abrir, así una ventana abierta un rato no ofrece funciones que ya empezaron
  const [ahora, setAhora] = useState(0)

  const vigentes = useMemo(
    () =>
      peliculas
        .map((p) => ({
          ...p,
          funciones: p.funciones.filter((f) => new Date(f.fechaHora).getTime() > ahora),
        }))
        .filter((p) => p.funciones.length),
    [peliculas, ahora],
  )
  const pelicula = vigentes.find((p) => p.slug === slug)
  // "Hoy" se calcula con la hora en que se abrió; antes de abrir no se muestra nada
  const hoy = ahora ? hoyEnMontevideo(new Date(ahora)) : ''
  const dias = pelicula
    ? [...new Set(pelicula.funciones.map((f) => hoyEnMontevideo(new Date(f.fechaHora))))]
    : []
  const delDia = pelicula
    ? pelicula.funciones.filter((f) => hoyEnMontevideo(new Date(f.fechaHora)) === dia)
    : []
  const elegida = delDia.find((f) => f.fechaHora + f.idioma + f.formato === funcion)
  const lista = Boolean(pelicula && dia && elegida)

  function abrir() {
    setAhora(Date.now())
    setSlug(preelegida ?? '')
    setDia('')
    setFuncion('')
    ventana.current?.showModal()
  }
  const cerrar = () => ventana.current?.close()

  // Un toque afuera de la caja (en el velo) la cierra
  useEffect(() => {
    const d = ventana.current
    if (!d) return
    const alTocar = (e: MouseEvent) => {
      if (e.target === d) d.close()
    }
    d.addEventListener('click', alTocar)
    return () => d.removeEventListener('click', alTocar)
  }, [])

  function elegirButacas() {
    if (!pelicula || !elegida) return
    cerrar()
    router.push(`/cinevision/${pelicula.slug}?dia=${dia}#funciones`)
  }

  const campo = 'flex flex-col gap-2'
  const etiqueta = 'text-[11px] font-extrabold tracking-[0.1em] uppercase'
  const selector =
    'h-[52px] w-full appearance-none border-[1.5px] bg-oscuro-caja pr-10 pl-4 text-[15px] font-bold text-blanco outline-none focus-visible:border-vivo-claro focus-visible:shadow-[0_0_0_2px_rgb(255_154_110/0.25)] disabled:border-oscuro-linea disabled:bg-transparent disabled:text-[#5c6270] border-oscuro-borde'

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className={`relative mt-[calc(min(28px,(100vw-32px)/11.5)*0.0944-2px)] flex h-[calc(min(28px,(100vw-32px)/11.5)*0.7656+4px)] cursor-pointer items-stretch overflow-hidden rounded-[8px] border-2 border-tinta bg-blanco p-0 text-tinta before:absolute before:-inset-y-2 before:inset-x-0 hover:text-acento md:mt-[3px] md:h-11 ${p ? 'lg:mt-[1.8px] lg:h-[34.6px] xl:mt-[3px] xl:h-11' : ''}`}
      >
        <span
          className={`flex items-center pr-[7px] pl-[9px] text-[10.5px] font-extrabold tracking-[0.06em] whitespace-nowrap uppercase md:pr-3.5 md:pl-4 md:text-[13px] md:tracking-[0.08em] ${
            p
              ? 'lg:pr-2.5 lg:pl-3 lg:text-[11px] lg:tracking-[0.07em] xl:pr-3.5 xl:pl-4 xl:text-[13px] xl:tracking-[0.08em]'
              : ''
          }`}
        >
          {textoBoton}
        </span>
        <span
          aria-hidden
          className={`-ml-2 flex w-[30px] items-center justify-center bg-acento text-[17px] leading-none text-blanco [clip-path:polygon(9px_0,100%_0,100%_100%,0_100%)] md:w-11 md:text-2xl md:[clip-path:polygon(12px_0,100%_0,100%_100%,0_100%)] ${
            p
              ? 'lg:w-[34px] lg:text-xl lg:[clip-path:polygon(10px_0,100%_0,100%_100%,0_100%)] xl:w-11 xl:text-2xl xl:[clip-path:polygon(12px_0,100%_0,100%_100%,0_100%)]'
              : ''
          }`}
        >
          <span className={`ml-1.5 md:ml-2 ${p ? 'lg:ml-1.5 xl:ml-2' : ''}`}>+</span>
        </span>
      </button>

      <dialog
        ref={ventana}
        aria-labelledby={`${id}-titulo`}
        className="m-auto w-[calc(100%-32px)] max-w-[440px] border-2 border-acento bg-tinta p-0 text-left text-blanco backdrop:bg-[rgb(1_16_35/0.72)] open:animate-[aparecer_180ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:open:animate-none"
      >
        <div className="flex flex-col px-5 pt-6 pb-6 md:px-8 md:pt-7 md:pb-8">
          <div className="mb-6 flex justify-center md:mb-7">
            <div className="flex h-11 items-stretch overflow-hidden rounded-[8px] border-2 border-blanco">
              <h2
                id={`${id}-titulo`}
                className="m-0 flex items-center px-4 text-[13px] font-extrabold tracking-[0.08em] whitespace-nowrap uppercase"
              >
                {textoBoton}
              </h2>
              <button
                type="button"
                onClick={cerrar}
                aria-label="Cerrar"
                className="-ml-2 flex w-11 cursor-pointer items-center justify-center border-0 bg-acento p-0 text-blanco [clip-path:polygon(12px_0,100%_0,100%_100%,0_100%)]"
              >
                <svg viewBox="0 0 14 14" width="16" height="16" aria-hidden className="ml-2">
                  <path
                    d="M2 2l10 10M12 2L2 12"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {vigentes.length ? (
            <>
              <div className={campo}>
                <label htmlFor={`${id}-pelicula`} className={`${etiqueta} text-oscuro-1`}>
                  Película
                </label>
                <Selector
                  id={`${id}-pelicula`}
                  className={selector}
                  value={slug}
                  onChange={(v) => {
                    setSlug(v)
                    setDia('')
                    setFuncion('')
                  }}
                  vacio="Elegí la película"
                  opciones={vigentes.map((p) => ({ valor: p.slug, texto: p.titulo }))}
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className={campo}>
                  <label
                    htmlFor={`${id}-dia`}
                    className={`${etiqueta} ${pelicula ? 'text-oscuro-1' : 'text-[#5c6270]'}`}
                  >
                    Día
                  </label>
                  <Selector
                    id={`${id}-dia`}
                    className={selector}
                    value={dia}
                    disabled={!pelicula}
                    onChange={(v) => {
                      setDia(v)
                      setFuncion('')
                    }}
                    vacio="Día"
                    opciones={dias.map((d) => ({ valor: d, texto: nombreDelDia(d, hoy) }))}
                  />
                </div>
                <div className={campo}>
                  <label
                    htmlFor={`${id}-funcion`}
                    className={`${etiqueta} ${dia ? 'text-oscuro-1' : 'text-[#5c6270]'}`}
                  >
                    Función
                  </label>
                  <Selector
                    id={`${id}-funcion`}
                    className={selector}
                    value={funcion}
                    disabled={!dia}
                    onChange={setFuncion}
                    vacio="Hora"
                    opciones={delDia.map((f) => ({
                      valor: f.fechaHora + f.idioma + f.formato,
                      texto: `${horaDeFuncion(f.fechaHora)} · ${nombreFormato(f.formato)}`,
                    }))}
                  />
                </div>
              </div>

              {lista && pelicula && elegida && (
                <p className="m-0 mt-5 border-l-[3px] border-acento bg-oscuro-caja px-3.5 py-3 text-[13px] leading-normal text-oscuro-1">
                  <b className="text-blanco">{pelicula.titulo}</b> · {diaCorto(dia)} ·{' '}
                  {horaDeFuncion(elegida.fechaHora)}
                  <br />
                  {nombreFormato(elegida.formato)} · {nombreIdioma(elegida.idioma)}
                </p>
              )}

              <button
                type="button"
                onClick={elegirButacas}
                disabled={!lista}
                className="mt-7 flex h-14 w-full cursor-pointer items-center justify-center gap-3 border-0 bg-acento text-sm font-extrabold tracking-[0.12em] text-blanco uppercase hover:bg-acento-hover disabled:cursor-default disabled:bg-oscuro-linea disabled:text-[#6b7180]"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" />
                  <path d="M14 7v10" strokeDasharray="2 2" />
                </svg>
                Elegir butacas
              </button>
              <p className="m-0 mt-3 text-center text-[13px] leading-[1.45] text-oscuro-2">
                {lista
                  ? 'En el paso siguiente elegís las butacas y las entradas.'
                  : 'Solo aparecen las funciones que todavía no empezaron.'}
              </p>
            </>
          ) : (
            <p className="m-0 text-center text-[15px] leading-normal text-oscuro-1">
              Por ahora no hay funciones para elegir. Fijate en la cartelera más tarde.
            </p>
          )}
        </div>
      </dialog>
    </>
  )
}

/** Un selector nativo (en el celular abre la lista del teléfono) con la flecha del boceto. */
function Selector({
  id,
  className,
  value,
  onChange,
  vacio,
  opciones,
  disabled,
}: {
  id: string
  className: string
  value: string
  onChange: (valor: string) => void
  vacio: string
  opciones: { valor: string; texto: string }[]
  disabled?: boolean
}) {
  return (
    <div className="relative">
      <select
        id={id}
        className={`${className} ${value ? '' : 'font-semibold text-oscuro-2'}`}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="" disabled>
          {vacio}
        </option>
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 12 8"
        width="12"
        height="8"
        aria-hidden
        className={`pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 ${disabled ? 'text-[#5c6270]' : 'text-vivo-claro'}`}
      >
        <path
          d="M1 1.5l5 5 5-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

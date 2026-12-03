'use client'

import { toast, useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { diaEnMontevideo, sumarDias } from '../publicidad/fechas'
import { etiquetaSemana, lunesActual, rangoSemana } from '../cinevision/semana'
import { Icono } from './panel/Iconos'

type Funcion = {
  id: number
  fechaHora: string
  idioma: string
  formato: string
  pelicula: { id: number; titulo?: string } | number
}

const ZONA = 'America/Montevideo'
const DIAS_CORTO = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const DIAS_LARGO = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
/** Un color por película, como los puntos del boceto */
export const COLORES_PELICULA = [
  '#b0466e',
  '#2f7391',
  '#c27d12',
  '#7d55a8',
  '#3d7a5c',
  '#2c5d8f',
  '#a4562f',
  '#8a6d3b',
  '#2b8a8a',
  '#c0392b',
]
const ABREV: Record<string, string> = { subtitulada: 'SUB', doblada: 'DOB' }

const diaDe = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: ZONA })
const horaDe = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-UY', {
    timeZone: ZONA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
const numeroDia = (dia: string) => Number(dia.slice(8, 10))

const idPelicula = (f: Funcion) => (typeof f.pelicula === 'object' ? f.pelicula.id : f.pelicula)
const tituloPelicula = (f: Funcion) =>
  typeof f.pelicula === 'object' ? (f.pelicula.titulo ?? 'Película') : 'Película'

// En la vista de la semana no se ven la búsqueda, la tabla ni las páginas de la lista de Payload
const SOLO_SEMANA = `.collection-list--funciones .list-controls,
.collection-list--funciones .collection-list__tables,
.collection-list--funciones .collection-list__no-results,
.collection-list--funciones .page-controls { display: none; }`

/**
 * Funciones (boceto del panel nuevo): se abre en la semana, de lunes a domingo, con una tarjeta por
 * función. "Lista" muestra la tabla de Payload con sus columnas y filtros. Arriba a la derecha
 * van "Copiar semana" (copia la semana anterior a la que se está viendo) y "Programar funciones".
 */
export function GrillaFunciones() {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const router = useRouter()
  const ruta = usePathname()
  const params = useSearchParams()
  const enLista = params.get('vista') === 'lista'
  const [lunes, setLunes] = useState(() => lunesActual())
  const [funciones, setFunciones] = useState<Funcion[]>([])
  const [cargando, setCargando] = useState(true)
  const [copiando, setCopiando] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const [recargas, setRecargas] = useState(0)
  const [lugar, setLugar] = useState<HTMLElement | null>(null)
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined)
  const api = `${serverURL ?? ''}${routes.api}/funciones`
  const nueva = `${routes.admin}/collections/funciones/create`
  const hoy = diaEnMontevideo(new Date())

  // Los botones van en el encabezado que arma Payload, y se vuelven a poner si lo reemplaza
  useEffect(() => {
    let caja: HTMLElement | null = null
    const poner = () => {
      const destino = document.querySelector<HTMLElement>(
        '.collection-list--funciones .list-header__actions',
      )
      if (!destino || (caja && destino.contains(caja))) return
      caja?.remove()
      caja = document.createElement('div')
      caja.className = 'fs-acciones'
      destino.append(caja)
      setLugar(caja)
    }
    poner()
    const obs = new MutationObserver(poner)
    obs.observe(document.body, { childList: true, subtree: true })
    return () => {
      obs.disconnect()
      caja?.remove()
      setLugar(null)
    }
  }, [])

  // Se vuelve a pedir la semana al cambiar de semana o después de copiar
  useEffect(() => {
    if (enLista) return
    let vigente = true
    const { desde, hasta } = rangoSemana(lunes)
    const consulta = new URLSearchParams({
      'where[and][0][fechaHora][greater_than_equal]': desde,
      'where[and][1][fechaHora][less_than]': hasta,
      sort: 'fechaHora',
      limit: '0',
      depth: '1',
    })
    fetch(`${api}?${consulta}`, { credentials: 'include' })
      .then((respuesta) => respuesta.json() as Promise<{ docs?: Funcion[] }>)
      .then((cuerpo) => {
        if (vigente) setFunciones(cuerpo.docs ?? [])
      })
      .catch(() => {
        if (vigente) toast.error('No se pudieron cargar las funciones.')
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => {
      vigente = false
    }
  }, [api, lunes, recargas, enLista])

  useEffect(() => () => clearTimeout(reloj.current), [])

  const irA = (nuevoLunes: string) => {
    setCargando(true)
    setConfirmar(false)
    setLunes(nuevoLunes)
  }

  // El primer toque pide confirmar en el mismo botón; si no se confirma, vuelve solo a como estaba
  const copiar = async () => {
    clearTimeout(reloj.current)
    if (!confirmar) {
      setConfirmar(true)
      reloj.current = setTimeout(() => setConfirmar(false), 4000)
      return
    }
    setConfirmar(false)
    setCopiando(true)
    try {
      const respuesta = await fetch(`${api}/copiar-semana`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ semana: lunes }),
      })
      const cuerpo = (await respuesta.json()) as {
        creadas?: number
        omitidas?: number
        error?: string
      }
      if (!respuesta.ok) {
        toast.error(cuerpo.error ?? 'No se pudo copiar la semana.')
        return
      }
      const omitidas = cuerpo.omitidas
        ? ` (${cuerpo.omitidas} ya estaban o no se pudieron copiar)`
        : ''
      toast.success(
        cuerpo.creadas
          ? `Se copiaron ${cuerpo.creadas} funciones de la semana anterior${omitidas}.`
          : `No había funciones nuevas para copiar${omitidas}.`,
      )
      setCargando(true)
      setRecargas((n) => n + 1)
      router.refresh()
    } finally {
      setCopiando(false)
    }
  }

  // Semana o lista, como un selector de dos opciones. Payload guarda los parámetros de la lista y los
  // vuelve a poner si la dirección queda sin ellos: por eso la semana también se pide con `vista`, así
  // cambia con un solo toque
  const vistas = (
    <nav className="fs-vistas" aria-label="Cómo ver las funciones">
      <Link href={`${ruta}?vista=semana`} aria-current={enLista ? undefined : 'page'}>
        Semana
      </Link>
      <Link href={`${ruta}?vista=lista`} aria-current={enLista ? 'page' : undefined}>
        Lista
      </Link>
    </nav>
  )

  const botones = (
    <>
      {!enLista && (
        <button
          type="button"
          className={`fs-btn fs-btn-linea${confirmar ? ' fs-confirmar' : ''}`}
          onClick={copiar}
          disabled={copiando}
          aria-live="polite"
        >
          <Icono nombre="copiar" />
          {copiando ? 'Copiando…' : confirmar ? '¿Copiar la semana anterior?' : 'Copiar semana'}
        </button>
      )}
      <Link href={nueva} className="fs-btn fs-btn-negro">
        <Icono nombre="mas" />
        Programar funciones
      </Link>
    </>
  )
  // En la compu los botones van en el encabezado; en el celular, a lo ancho debajo del título
  const acciones = (
    <>
      {lugar && createPortal(botones, lugar)}
      <div className="fs-acciones fs-acciones-movil">{botones}</div>
    </>
  )

  if (enLista) {
    return (
      <>
        {acciones}
        <div className="fs-cambiar">{vistas}</div>
      </>
    )
  }

  const dias = DIAS_CORTO.map((corto, i) => {
    const dia = sumarDias(lunes, i)
    return { corto, i, dia, funciones: funciones.filter((f) => diaDe(f.fechaHora) === dia) }
  })

  return (
    <>
      <style>{SOLO_SEMANA}</style>
      {acciones}
      <section className="fs-tarjeta" aria-labelledby="fs-titulo" aria-busy={cargando}>
        <div className="fs-nav">
          <button
            type="button"
            className="fs-redondo"
            aria-label="Semana anterior"
            onClick={() => irA(sumarDias(lunes, -7))}
          >
            <Icono nombre="chev" className="mp-i fs-izq" />
          </button>
          <button
            type="button"
            className="fs-redondo"
            aria-label="Semana siguiente"
            onClick={() => irA(sumarDias(lunes, 7))}
          >
            <Icono nombre="chev" />
          </button>
          <h2 id="fs-titulo">{etiquetaSemana(lunes)}</h2>
          <span className="fs-cuenta">
            {cargando
              ? ''
              : funciones.length
                ? `${funciones.length} ${funciones.length === 1 ? 'función' : 'funciones'}`
                : 'Sin funciones'}
          </span>
          {vistas}
        </div>
        {!cargando && !funciones.length ? (
          <div className="fs-vacio">
            <p>
              <b>Esta semana todavía no tiene funciones.</b>
              Podés programarlas o copiar las de la semana anterior.
            </p>
            <div className="fs-vacio-acciones">
              <button
                type="button"
                className={`fs-btn fs-btn-linea${confirmar ? ' fs-confirmar' : ''}`}
                onClick={copiar}
                disabled={copiando}
              >
                <Icono nombre="copiar" />
                {confirmar ? '¿Copiar la semana anterior?' : 'Copiar la semana anterior'}
              </button>
              <Link href={nueva} className="fs-btn fs-btn-negro">
                <Icono nombre="mas" />
                Programar funciones
              </Link>
            </div>
          </div>
        ) : (
          <div className={`fs-grilla${cargando ? ' fs-cargando' : ''}`}>
            {dias.map(({ corto, i, dia, funciones: delDia }) => (
              <div key={dia} className={`fs-dia${dia === hoy ? ' fs-hoy' : ''}`}>
                <div className="fs-dia-cab">
                  <small>{corto}</small>
                  <span aria-current={dia === hoy ? 'date' : undefined}>{numeroDia(dia)}</span>
                </div>
                <div className="fs-fns">
                  {delDia.length ? (
                    delDia.map((f) => (
                      <Link
                        key={f.id}
                        href={`${routes.admin}/collections/funciones/${f.id}`}
                        className="fs-fn"
                        style={
                          {
                            '--c': COLORES_PELICULA[idPelicula(f) % COLORES_PELICULA.length],
                          } as React.CSSProperties
                        }
                        aria-label={`${tituloPelicula(f)}, ${DIAS_LARGO[i]} ${numeroDia(dia)} a las ${horaDe(f.fechaHora)}, ${f.idioma} ${f.formato.toUpperCase()}`}
                      >
                        <b>{horaDe(f.fechaHora)}</b>
                        <span>{tituloPelicula(f)}</span>
                        <small>
                          {ABREV[f.idioma] ?? f.idioma} {f.formato.toUpperCase()}
                        </small>
                      </Link>
                    ))
                  ) : (
                    <p className="fs-sin">Sin funciones</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

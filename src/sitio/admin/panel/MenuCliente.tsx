'use client'

import { toast } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'

import { areaActual, type AreaMenu } from './areas'
import { haceCuanto } from './avisos'
import { TituloDePantalla } from './TituloDePantalla'
import { Icono } from './Iconos'

const CELULAR = '(max-width: 760px)'
const sinSuscripcion = () => () => {}
const GUARDADO = 'panel-menu-abierto'

const leerGuardado = () => {
  try {
    return localStorage.getItem(GUARDADO) === '1'
  } catch {
    return false
  }
}
const guardar = (abierto: boolean) => {
  try {
    localStorage.setItem(GUARDADO, abierto ? '1' : '0')
  } catch {
    // Sin almacenamiento (ventana privada): el menú arranca cerrado
  }
}

/** Un mensaje de los formularios para la ventana de Mensajes del menú */
export type MensajeCorto = {
  de: string
  texto: string
  tipo: string
  fecha: string
  nuevo: boolean
  href: string
}

/**
 * La tira de íconos del panel. En la compu queda fija a la izquierda y se puede expandir con los nombres.
 * En el celular la abre la hamburguesa de arriba a la derecha y cae desde arriba; se cierra solo con la X.
 */
export function MenuCliente({
  areas,
  admin,
  conteos = {},
  mensajes = [],
}: {
  areas: AreaMenu[]
  admin: string
  conteos?: Partial<Record<string, number>>
  mensajes?: MensajeCorto[]
}) {
  const ruta = usePathname()
  const actual = areaActual(areas, ruta)
  const enInicio = ruta === admin || ruta === `${admin}/`

  // En el servidor no hay body donde poner la hamburguesa: aparece al hidratar
  const montado = useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false,
  )
  const [celular, setCelular] = useState(false)
  const [abierto, setAbierto] = useState(false)
  const [cajon, setCajon] = useState(false)
  const [fly, setFly] = useState<{ clave: string; estilo: CSSProperties } | null>(null)
  const [desplegada, setDesplegada] = useState<string | null>(actual)
  const riel = useRef<HTMLElement>(null)
  const flyRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const mq = window.matchMedia(CELULAR)
    const cambiar = () => {
      setCelular(mq.matches)
      setAbierto(mq.matches ? false : leerGuardado())
      setFly(null)
    }
    cambiar()
    mq.addEventListener('change', cambiar)
    return () => mq.removeEventListener('change', cambiar)
  }, [])

  // El resto del panel se acomoda con estas marcas: el ancho del riel en la compu y el lugar del cajón en el celular
  useEffect(() => {
    const html = document.documentElement
    html.toggleAttribute('data-menu-abierto', abierto)
    html.toggleAttribute('data-menu-cajon', celular && cajon)
    return () => {
      html.removeAttribute('data-menu-abierto')
      html.removeAttribute('data-menu-cajon')
    }
  }, [abierto, cajon, celular])

  // Al cambiar de página se cierra lo que flota; el cajón del celular queda como estaba
  const [rutaAntes, setRutaAntes] = useState(ruta)
  if (ruta !== rutaAntes) {
    setRutaAntes(ruta)
    setFly(null)
    setDesplegada(actual)
  }

  const cerrarFly = useCallback(() => setFly(null), [])

  useEffect(() => {
    if (!fly) return
    const fuera = (e: PointerEvent) => {
      const t = e.target as Node
      if (flyRef.current?.contains(t) || riel.current?.contains(t)) return
      setFly(null)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFly(null)
    }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [fly])

  const tocarArea = (clave: string, boton: HTMLElement) => {
    if (abierto) {
      setDesplegada((d) => (d === clave ? null : clave))
      return
    }
    if (fly?.clave === clave) {
      setFly(null)
      return
    }
    const r = boton.getBoundingClientRect()
    const top = Math.max(12, Math.min(r.top - 8, window.innerHeight - 420))
    setFly({
      clave,
      estilo: celular
        ? { top, right: window.innerWidth - r.left + 12 }
        : { top, left: r.right + 14 },
    })
  }

  const cambiarModo = (valor: boolean) => {
    setAbierto(valor)
    setFly(null)
    if (!celular) guardar(valor)
  }

  const areaFly = fly && areas.find((a) => a.clave === fly.clave)

  return (
    <>
      {/* Va directo en el body: dentro del panel, la barra de arriba de Payload la tapaba en algunas pantallas */}
      {montado &&
        createPortal(
          <button
            type="button"
            className="mp-hamburguesa"
            aria-expanded={cajon}
            aria-controls="mp-riel"
            aria-label={cajon ? 'Cerrar el menú' : 'Abrir el menú'}
            onClick={() => {
              setCajon((c) => !c)
              setAbierto(false)
              setFly(null)
            }}
          >
            <Icono nombre={cajon ? 'x' : 'menu'} />
          </button>,
          document.body,
        )}

      <TituloDePantalla areas={areas} admin={admin} />

      {celular && cajon && abierto && (
        <div className="mp-velo" aria-hidden="true" onClick={() => cambiarModo(false)} />
      )}

      <nav
        id="mp-riel"
        ref={riel}
        className={`mp-riel${abierto ? ' mp-abierto' : ''}`}
        aria-label="Menú del panel"
      >
        <ul className="mp-lista">
          <li style={{ '--n': 0 } as CSSProperties}>
            <Link
              href={admin}
              className={`mp-ic-btn${enInicio ? ' es-actual' : ''}`}
              aria-current={enInicio ? 'page' : undefined}
              data-tip="Panel de control"
            >
              <span className="mp-ic">
                <Icono nombre="inicio" />
              </span>
              <span className="mp-nombre">Panel de control</span>
            </Link>
          </li>
          {areas.map((a, i) => {
            const esActual = a.clave === actual
            const expandida = abierto ? desplegada === a.clave : fly?.clave === a.clave
            const pendientes = conteos[a.clave] ?? 0
            return (
              <li key={a.clave} style={{ '--n': i + 1 } as CSSProperties}>
                <button
                  type="button"
                  className={`mp-ic-btn${esActual ? ' es-actual' : ''}`}
                  aria-expanded={expandida}
                  aria-current={esActual ? 'true' : undefined}
                  data-tip={a.nombre}
                  aria-label={pendientes ? `${a.nombre}, ${pendientes} pendientes` : undefined}
                  onClick={(e) => tocarArea(a.clave, e.currentTarget)}
                >
                  <span className="mp-ic">
                    <Icono nombre={a.icono} />
                    {pendientes > 0 && (
                      <span className="mp-badge" aria-hidden="true">
                        {pendientes > 99 ? '99+' : pendientes}
                      </span>
                    )}
                  </span>
                  <span className="mp-nombre">{a.nombre}</span>
                  <Icono nombre="chev" className="mp-i mp-flecha" />
                </button>
                {abierto && desplegada === a.clave && (
                  <ul className="mp-sub">
                    {a.clave === 'mensajes' &&
                      mensajes.map((m) => (
                        <li key={m.href}>
                          <Link href={m.href} className="mp-sub-item mp-sub-msj">
                            {m.nuevo && <span className="mp-punto" aria-label="Sin leer" />}
                            <span className="mp-txt">
                              <b>{m.de}</b> · {m.texto}
                            </span>
                          </Link>
                        </li>
                      ))}
                    <Opciones area={a} ruta={ruta} clase="mp-sub-item" />
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
        {/* Salir va en el menú de la cuenta, arriba a la derecha, como en el boceto */}
        <div className="mp-pie" style={{ '--n': areas.length + 1 } as CSSProperties}>
          <button
            type="button"
            className="mp-ic-btn mp-toggle"
            aria-pressed={abierto}
            data-tip={abierto ? 'Achicar el menú' : 'Expandir el menú'}
            onClick={() => cambiarModo(!abierto)}
          >
            <span className="mp-ic">
              <Icono nombre="expandir" />
            </span>
            <span className="mp-nombre">{abierto ? 'Achicar el menú' : 'Expandir el menú'}</span>
          </button>
        </div>
      </nav>

      {areaFly && fly && (
        <div
          ref={flyRef}
          className="mp-flyout"
          style={fly.estilo}
          role="dialog"
          aria-label={areaFly.nombre}
        >
          <div className="mp-fly-cab">
            <span className="mp-fly-ic">
              <Icono nombre={areaFly.icono} />
            </span>
            <div>
              <p className="mp-fly-tit">{areaFly.nombre}</p>
              {areaFly.bajada && <p className="mp-fly-bajada">{areaFly.bajada}</p>}
            </div>
          </div>
          {areaFly.clave === 'mensajes' && mensajes.length > 0 && (
            <ul className="mp-fly-msjs">
              {mensajes.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="mp-fly-msj" onClick={cerrarFly}>
                    <span
                      className={`mp-punto${m.nuevo ? '' : ' es-leido'}`}
                      aria-label={m.nuevo ? 'Sin leer' : undefined}
                    />
                    <span>
                      <b>{m.de}</b>
                      {m.texto && <span>{m.texto}</span>}
                      <small>
                        {m.tipo} · {haceCuanto(m.fecha)}
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ul className="mp-fly-lista">
            <Opciones
              area={areaFly}
              ruta={ruta}
              clase="mp-fly-item"
              alElegir={cerrarFly}
              conFlecha
            />
          </ul>
        </div>
      )}
    </>
  )
}

function Opciones({
  area,
  ruta,
  clase,
  alElegir,
  conFlecha,
}: {
  area: AreaMenu
  ruta: string
  clase: string
  alElegir?: () => void
  conFlecha?: boolean
}) {
  return (
    <>
      {area.items.map((it) => {
        // Si dos ítems coinciden (Funciones y Programar funciones), se marca el más preciso
        const coincide = (h: string) => ruta === h || ruta.startsWith(`${h}/`)
        const esta =
          coincide(it.href) &&
          !area.items.some((o) => o.href.length > it.href.length && coincide(o.href))
        if (it.pronto) {
          return (
            <li key={it.href}>
              <button
                type="button"
                className={`${clase} mp-pronto`}
                onClick={() => {
                  toast.info(it.pronto)
                  alElegir?.()
                }}
              >
                <span className="mp-txt">{it.nombre}</span>
                <span className="mp-nota">{it.nota}</span>
              </button>
            </li>
          )
        }
        return (
          <li key={it.href}>
            <Link
              href={it.href}
              className={`${clase}${esta ? ' es-actual' : ''}`}
              aria-current={esta ? 'page' : undefined}
              onClick={alElegir}
            >
              <span className="mp-txt">{it.nombre}</span>
              {it.nota && <span className="mp-nota">{it.nota}</span>}
              {conFlecha && <Icono nombre="chev" className="mp-i mp-chev" />}
            </Link>
          </li>
        )
      })}
      {area.nuevo && (
        <li>
          <Link href={area.nuevo.href} className="mp-nuevo" onClick={alElegir}>
            <Icono nombre="mas" />
            {area.nuevo.nombre}
          </Link>
        </li>
      )}
    </>
  )
}

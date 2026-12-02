'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { Aviso } from './avisos'
import { Icono } from './Iconos'

type Usuario = { nombre: string; iniciales: string; rol: string }

type Props = {
  avisos: Aviso[]
  vistosHasta: string | null
  usuario: Usuario
  admin: string
  api: string
}

const MINUTO = 60 * 1000

/** "hace 5 min", "hace 3 h", "ayer", "hace 4 días". Solo se calcula al abrir la campana. */
export function haceCuanto(fecha: string, ahora = Date.now()): string {
  const min = Math.max(0, Math.round((ahora - new Date(fecha).getTime()) / MINUTO))
  if (min < 1) return 'recién'
  if (min < 60) return `hace ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.round(h / 24)
  return d === 1 ? 'ayer' : `hace ${d} días`
}

export function AccionesCliente({ avisos, vistosHasta, usuario, admin, api }: Props) {
  const router = useRouter()
  const [abierto, setAbierto] = useState<'avisos' | 'usuario' | null>(null)
  const [vistos, setVistos] = useState(vistosHasta)
  const caja = useRef<HTMLDivElement>(null)

  const desde = vistos ? new Date(vistos).getTime() : 0
  const nuevos = avisos.filter((a) => new Date(a.fecha).getTime() > desde)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(null)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(null)
    }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])

  const alternar = (cual: 'avisos' | 'usuario') => setAbierto((a) => (a === cual ? null : cual))
  const cerrar = () => setAbierto(null)

  const marcarLeido = async () => {
    const r = await fetch(`${api}/usuarios/avisos-vistos`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => null)
    if (!r?.ok) return
    const { avisosVistos } = (await r.json()) as { avisosVistos: string }
    setVistos(avisosVistos)
    router.refresh()
  }

  return (
    <div className="mp-acciones" ref={caja}>
      <button
        type="button"
        className="mp-redondo"
        aria-label={nuevos.length ? `Avisos, ${nuevos.length} sin leer` : 'Avisos'}
        aria-expanded={abierto === 'avisos'}
        aria-controls="mp-pop-avisos"
        onClick={() => alternar('avisos')}
      >
        <Icono nombre="campana" />
        {nuevos.length > 0 && <span className="mp-badge">{nuevos.length}</span>}
      </button>

      <button
        type="button"
        className="mp-usuario"
        aria-label={`Tu cuenta: ${usuario.nombre}`}
        aria-expanded={abierto === 'usuario'}
        aria-controls="mp-pop-usuario"
        onClick={() => alternar('usuario')}
      >
        <span className="mp-avatar" aria-hidden="true">
          {usuario.iniciales}
        </span>
        <span className="mp-u-txt">
          <b>{usuario.nombre}</b>
          {usuario.rol && <small>{usuario.rol}</small>}
        </span>
        <Icono nombre="abajo" className="mp-i mp-u-flecha" />
      </button>

      {abierto === 'avisos' && (
        <div className="mp-pop" id="mp-pop-avisos" role="dialog" aria-label="Avisos">
          <div className="mp-pop-cab">
            <h2>Avisos</h2>
            {nuevos.length > 0 && (
              <button type="button" className="mp-link" onClick={marcarLeido}>
                Marcar todo como leído
              </button>
            )}
          </div>
          {avisos.length === 0 ? (
            <p className="mp-pop-vacio">No hay nada pendiente.</p>
          ) : (
            <ul className="mp-avisos">
              {avisos.map((a) => {
                const esNuevo = new Date(a.fecha).getTime() > desde
                return (
                  <li key={a.clave}>
                    <Link
                      href={a.href}
                      className={`mp-aviso${esNuevo ? ' es-nuevo' : ''}`}
                      onClick={cerrar}
                    >
                      <span className="mp-redondo mp-redondo-chico" aria-hidden="true">
                        <Icono nombre={a.area} />
                      </span>
                      <span className="mp-aviso-cuerpo">
                        <span className="mp-aviso-txt">
                          {a.antes} {a.destacado && <b>{a.destacado}</b>} {a.despues}
                        </span>
                        <small>
                          {esNuevo && <span className="mp-punto" aria-label="Nuevo" />}
                          {a.etiqueta} · {haceCuanto(a.fecha)}
                        </small>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          <div className="mp-pop-pie">
            <span>Te avisa solo de lo que te toca según tu rol.</span>
            <Link href={`${admin}/account`} className="mp-link" onClick={cerrar}>
              Preferencias
            </Link>
          </div>
        </div>
      )}

      {abierto === 'usuario' && (
        <div
          className="mp-pop mp-pop-usuario"
          id="mp-pop-usuario"
          role="dialog"
          aria-label="Tu cuenta"
        >
          <div className="mp-yo">
            <span className="mp-avatar" aria-hidden="true">
              {usuario.iniciales}
            </span>
            <span>
              <b>{usuario.nombre}</b>
              {usuario.rol && <small>{usuario.rol}</small>}
            </span>
          </div>
          <ul className="mp-menu-u">
            <li>
              <Link href={`${admin}/account`} onClick={cerrar}>
                Mi cuenta <Icono nombre="chev" />
              </Link>
            </li>
            <li>
              <Link href={`${admin}/account#field-avisosEmail`} onClick={cerrar}>
                Preferencias de avisos <Icono nombre="chev" />
              </Link>
            </li>
            <li>
              <a href={`${admin}/logout`}>Salir</a>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}

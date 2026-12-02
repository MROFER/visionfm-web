'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { type AreaMenu, ubicar } from './areas'
import { Icono } from './Iconos'

/** Los encabezados de las pantallas de Payload: el de las listas y el de los documentos y fichas */
const CABECERAS = 'header.list-header, .doc-header'

/**
 * Arriba del título de cada pantalla (boceto del panel nuevo): la flecha para volver y, en gris, dónde
 * se está ("Cinevisión · Funciones"). Payload arma el encabezado después de cargar la página, así que se
 * busca y se vuelve a poner cada vez que lo reemplaza.
 */
export function TituloDePantalla({ areas, admin }: { areas: AreaMenu[]; admin: string }) {
  const ruta = usePathname()
  const ubicacion = ubicar(areas, ruta, admin)
  const [lugar, setLugar] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (!ubicacion) return
    let caja: HTMLElement | null = null
    const poner = () => {
      const cabecera = document.querySelector<HTMLElement>(CABECERAS)
      if (!cabecera || (caja && cabecera.contains(caja))) return
      caja?.remove()
      caja = document.createElement('div')
      caja.className = 'mp-cab-extra'
      cabecera.prepend(caja)
      cabecera.classList.add('mp-con-volver')
      setLugar(caja)
    }
    poner()
    const obs = new MutationObserver(poner)
    obs.observe(document.body, { childList: true, subtree: true })
    return () => {
      obs.disconnect()
      caja?.parentElement?.classList.remove('mp-con-volver')
      caja?.remove()
      setLugar(null)
    }
  }, [ubicacion?.sobre, ubicacion?.volver]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!ubicacion || !lugar) return null
  return createPortal(
    <>
      <Link href={ubicacion.volver} className="mp-volver" aria-label="Volver">
        <Icono nombre="volver" />
      </Link>
      <p className="mp-sobre">{ubicacion.sobre}</p>
    </>,
    lugar,
  )
}

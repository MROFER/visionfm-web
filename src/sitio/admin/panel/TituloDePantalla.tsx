'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { type AreaMenu, ubicar } from './areas'
import { Icono } from './Iconos'

/** Los encabezados de las pantallas de Payload: el de las listas y el de los documentos y fichas */
const CABECERAS = 'header.list-header, .doc-header'

/**
 * Arriba del título de cada pantalla: las migas ("Inicio › Noticias › La rambla…"). Cada parte anterior se
 * toca para volver ahí, así que no hace falta otra flecha de volver. Payload arma el encabezado después de
 * cargar la página, así que se busca y se vuelve a poner cada vez que lo reemplaza. En un documento, la
 * última miga es su título, que se lee del encabezado.
 */
export function TituloDePantalla({ areas, admin }: { areas: AreaMenu[]; admin: string }) {
  const ruta = usePathname()
  const ubicacion = ubicar(areas, ruta, admin)
  const [lugar, setLugar] = useState<HTMLElement | null>(null)
  const [titulo, setTitulo] = useState('')
  const clave = ubicacion?.migas.map((m) => m.href ?? m.nombre).join('|')

  useEffect(() => {
    if (!ubicacion) return
    let caja: HTMLElement | null = null
    const poner = () => {
      const cabecera = document.querySelector<HTMLElement>(CABECERAS)
      if (!cabecera) return
      setTitulo(cabecera.querySelector('h1')?.textContent?.trim() ?? '')
      if (caja && cabecera.contains(caja)) return
      caja?.remove()
      caja = document.createElement('nav')
      caja.className = 'mp-migas'
      caja.setAttribute('aria-label', 'Dónde estás')
      cabecera.prepend(caja)
      cabecera.classList.add('mp-con-migas')
      setLugar(caja)
    }
    poner()
    const obs = new MutationObserver(poner)
    obs.observe(document.body, { childList: true, subtree: true, characterData: true })
    return () => {
      obs.disconnect()
      caja?.parentElement?.classList.remove('mp-con-migas')
      caja?.remove()
      setLugar(null)
    }
  }, [clave]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!ubicacion || !lugar) return null
  const actual = ubicacion.actual ?? titulo
  return createPortal(
    <ol>
      {ubicacion.migas.map((m) => (
        <Fragment key={m.href ?? m.nombre}>
          <li>{m.href ? <Link href={m.href}>{m.nombre}</Link> : <span>{m.nombre}</span>}</li>
          <li aria-hidden className="mp-migas-sep">
            <Icono nombre="chev" />
          </li>
        </Fragment>
      ))}
      {actual && (
        <li aria-current="page" className="mp-migas-actual">
          {actual}
        </li>
      )}
    </ol>,
    lugar,
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  DIRECTOS_CELULAR,
  enlaceWebActual,
  grupoActual,
  MENU_WEB,
  telefonoParaLink,
  type GrupoMenu,
} from '../../navegacion'
import type { Clima } from '../../datos/clima'
import { BotonEnVivo } from '../reproductor/BotonEnVivo'
import { CabeceraCelular } from '../reproductor/CabeceraCelular'
import { LogoApilado } from '../ui/Logo'
import { Cinta, type NotaCinta } from './Cinta'

// Cada línea de la hamburguesa del celular
const LINEA =
  'absolute right-0 h-[3px] w-7 bg-current transition-[translate,rotate,scale,opacity] duration-200 ease-out motion-reduce:transition-none'

/**
 * Header del sitio (design/LEEME.md, sección 6). Desde 1024 px: cinco links directos (Programación,
 * Entrevistas, Noticias, Cinevisión e Institucional), sin desplegables, y el botón "Escuchar en vivo". Más angosto: logo y radio animados (CabeceraCelular), hamburguesa con grupos en
 * acordeón y, debajo, la cinta con la fecha, las destacadas y el clima.
 */
export function Encabezado({
  menu,
  telefono,
  cinta,
}: {
  menu: GrupoMenu[]
  telefono: string
  cinta: { notas: NotaCinta[]; clima: Clima | null }
}) {
  const ruta = usePathname()
  const actual = grupoActual(ruta)
  const enlaceWeb = enlaceWebActual(ruta)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [grupoAbierto, setGrupoAbierto] = useState<GrupoMenu['clave'] | null>(null)
  const [rutaAnterior, setRutaAnterior] = useState(ruta)
  const enInicio = ruta === '/'
  // En el celular, fuera del Inicio, el encabezado toma una sombra suave cuando la página ya bajó y el
  // contenido pasa por debajo (en lugar de la línea, que ya no va)
  const [bajo, setBajo] = useState(false)
  useEffect(() => {
    if (enInicio) return
    const medir = () => setBajo(window.scrollY > 4)
    medir()
    window.addEventListener('scroll', medir, { passive: true })
    return () => window.removeEventListener('scroll', medir)
  }, [enInicio])

  // Al navegar se cierra todo
  if (ruta !== rutaAnterior) {
    setRutaAnterior(ruta)
    setMenuAbierto(false)
  }

  // Con el menú del celular abierto, la página de atrás queda quieta
  useEffect(() => {
    if (!menuAbierto) return
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [menuAbierto])

  return (
    <>
      {/* Celular: el menú abierto queda encima de la página, que se oscurece; tocarla lo cierra */}
      {menuAbierto && (
        <div
          aria-hidden
          onClick={() => setMenuAbierto(false)}
          className="fixed inset-0 z-[19] bg-tinta/60 lg:hidden"
        />
      )}
      {/* En el celular el encabezado no lleva la línea de abajo (29/11/2026). En el Inicio va sobre la crema del hero, también al bajar; en las demás páginas, al bajar toma una sombra suave */}
      <header
        className={`relative z-20 border-b-[3px] border-marino bg-blanco transition-shadow duration-200 max-lg:border-b-transparent ${
          enInicio ? 'max-lg:bg-crema' : bajo ? 'max-lg:shadow-[0_6px_18px_rgb(1_16_35/0.09)]' : ''
        }`}
      >
        {/* Web */}
        <div className="contenedor hidden items-center justify-between gap-4 py-2 lg:flex">
          <Link href="/" className="text-marino" aria-label="Visión FM 96.5, ir al inicio">
            <LogoApilado tamano={40} className="block" />
          </Link>
          {/* Cinco links directos, sin desplegables (3/12/2026): las opciones de cada uno están en su página */}
          <nav aria-label="Principal" className="flex gap-7 text-marino-menu">
            {MENU_WEB.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                aria-current={ruta === e.href ? 'page' : undefined}
                className={`flex min-h-12 items-center text-[13px] font-extrabold tracking-[0.08em] uppercase no-underline hover:text-acento-hover ${
                  enlaceWeb === e.href ? 'shadow-[inset_0_-3px_0_var(--color-acento)]' : ''
                }`}
              >
                {e.etiqueta}
              </Link>
            ))}
          </nav>
          <BotonEnVivo variante="header" compacto />
        </div>

        {/* Celular y tablet */}
        <div className="flex flex-col gap-3 px-4 py-3 md:px-6 lg:hidden">
          <div className="relative">
            <CabeceraCelular />
            <button
              type="button"
              aria-label="Menú"
              aria-expanded={menuAbierto}
              aria-controls="menu-movil"
              onClick={() => setMenuAbierto(!menuAbierto)}
              className="absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-end text-marino"
            >
              {/* Tres líneas sin recuadro, alineadas al margen; al abrir, la de arriba y la de abajo giran y
                  forman la cruz, y la del medio se desvanece */}
              <span aria-hidden className="relative block h-5 w-7">
                <span
                  className={`${LINEA} top-0 ${menuAbierto ? 'translate-y-[8.5px] rotate-45' : ''}`}
                />
                <span
                  className={`${LINEA} top-[8.5px] ${menuAbierto ? 'scale-x-40 opacity-0' : ''}`}
                />
                <span
                  className={`${LINEA} top-[17px] ${menuAbierto ? '-translate-y-[8.5px] -rotate-45' : ''}`}
                />
              </span>
            </button>
          </div>
          <Cinta notas={cinta.notas} clima={cinta.clima} />
          {menuAbierto && (
            // Encima de la página, sin empujarla: tapa la línea del encabezado y la repite abajo
            <div className="absolute inset-x-0 top-full z-10 border-b-[3px] border-marino bg-blanco px-4 pb-3 shadow-[0_16px_24px_rgb(1_16_35/0.18)] md:px-6">
              <nav
                id="menu-movil"
                aria-label="Principal"
                // El encabezado es fijo: el menú abierto se desplaza adentro si no entra en la pantalla
                className="flex max-h-[calc(100dvh-7rem)] flex-col overflow-y-auto overscroll-contain border-t-[3px] border-marino text-marino-menu"
              >
                {DIRECTOS_CELULAR.map((e) => {
                  const enSeccion = ruta === e.href || ruta.startsWith(`${e.href}/`)
                  return (
                    <Link
                      key={e.href}
                      href={e.href}
                      onClick={() => setMenuAbierto(false)}
                      aria-current={ruta === e.href ? 'page' : undefined}
                      className={`flex min-h-[52px] items-center border-b border-linea text-[15px] font-extrabold tracking-[0.08em] uppercase no-underline ${
                        enSeccion ? 'text-acento' : ''
                      }`}
                    >
                      {e.etiqueta}
                    </Link>
                  )
                })}
                {menu
                  .filter((g) => g.clave === 'institucional')
                  .map((g) => {
                    const abierto = grupoAbierto === g.clave
                    return (
                      <div key={g.clave} className="border-b border-linea">
                        <button
                          type="button"
                          aria-expanded={abierto}
                          onClick={() => setGrupoAbierto(abierto ? null : g.clave)}
                          className={`flex min-h-[52px] w-full cursor-pointer items-center justify-between text-[15px] font-extrabold tracking-[0.08em] uppercase ${
                            actual === g.clave ? 'text-acento' : ''
                          }`}
                        >
                          {g.etiqueta}
                          <span aria-hidden className="text-xl font-semibold">
                            {abierto ? '−' : '+'}
                          </span>
                        </button>
                        {abierto && (
                          <div className="flex flex-col pb-2">
                            {g.enlaces.map((e) => (
                              <Link
                                key={e.href}
                                href={e.href}
                                onClick={() => setMenuAbierto(false)}
                                aria-current={ruta === e.href ? 'page' : undefined}
                                className="flex min-h-11 items-center pl-3 text-base font-semibold no-underline"
                              >
                                {e.etiqueta}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                <a
                  href={`tel:${telefonoParaLink(telefono)}`}
                  className="flex min-h-[52px] items-center font-extrabold no-underline"
                >
                  Llamá a la radio: {telefono}
                </a>
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  )
}

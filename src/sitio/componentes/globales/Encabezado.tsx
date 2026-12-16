'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

import { DIRECTOS_CELULAR, enlaceWebActual, MENU_WEB, telefonoParaLink } from '../../navegacion'
import type { Clima } from '../../datos/clima'
import { BotonEnVivo } from '../reproductor/BotonEnVivo'
import { CabeceraCelular } from '../reproductor/CabeceraCelular'
import { LogoApilado } from '../ui/Logo'
import { LinkInicio } from '../ui/LinkInicio'
import { huecoDelPozo, PozoBarra } from '../ui/Pozo'
import { Cinta, type NotaCinta } from './Cinta'

// Cada línea de la hamburguesa del celular
const LINEA =
  'absolute right-0 h-[3px] w-7 bg-current transition-[translate,rotate,scale,opacity] duration-200 ease-out motion-reduce:transition-none'

/**
 * Header del sitio (design/LEEME.md, sección 6). Desde 1024 px: cinco links directos (Programación,
 * Entrevistas, Noticias, Cinevisión e Institucional), sin desplegables, y el botón "Escuchar en vivo". Más angosto: logo y radio animados (CabeceraCelular), hamburguesa con links
 * directos y, debajo, la cinta con la fecha, las destacadas y el clima.
 */
export function Encabezado({
  telefono,
  cinta,
}: {
  telefono: string
  cinta: { notas: NotaCinta[]; clima: Clima | null }
}) {
  const ruta = usePathname()
  const enlaceWeb = enlaceWebActual(ruta)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [rutaAnterior, setRutaAnterior] = useState(ruta)
  const enInicio = ruta === '/'
  // Cuando la página ya bajó y el contenido pasa por debajo: en el celular, fuera del Inicio, el encabezado
  // toma una sombra suave (en lugar de la línea, que ya no va). En tablet (9/12/2026), en todas las páginas,
  // el último píxel del encabezado se vuelve vidrio y lleva la sombra suave. En celular y tablet, en el
  // Inicio, el encabezado es crema solo mientras tiene la crema del hero debajo, y blanco después, como el
  // resto del sitio; el menú abierto toma el mismo color que tenga el encabezado en ese momento
  const [bajo, setBajo] = useState(false)
  const [sobreHero, setSobreHero] = useState(true)
  useEffect(() => {
    const medir = () => {
      setBajo(window.scrollY > 4)
      // La crema del hero termina donde empieza la publicidad (blanca) o, si no hay, donde termina el hero
      const finCrema = enInicio
        ? (document.querySelector('[data-fin-crema]') ??
          document.querySelector('[data-hero-inicio]'))
        : null
      const encabezado = document.querySelector('header')
      const limite = finCrema?.hasAttribute('data-fin-crema')
        ? finCrema.getBoundingClientRect().top
        : finCrema?.getBoundingClientRect().bottom
      setSobreHero(
        limite !== undefined && !!encabezado && limite > encabezado.getBoundingClientRect().bottom,
      )
    }
    medir()
    window.addEventListener('scroll', medir, { passive: true })
    window.addEventListener('resize', medir)
    return () => {
      window.removeEventListener('scroll', medir)
      window.removeEventListener('resize', medir)
    }
  }, [enInicio])
  const vidrioAbajo = bajo && !menuAbierto

  // Web: el pozo deforma el borde de abajo del encabezado bajo la sección elegida (13/12/2026). Va fuera del
  // <header>, que al bajar recorta su último píxel con una máscara; se ubica midiendo el enlace elegido
  const navWeb = useRef<HTMLElement>(null)
  const [pozo, setPozo] = useState<{ izquierda: number; ancho: number } | null>(null)
  useLayoutEffect(() => {
    const nav = navWeb.current
    const elegido = nav?.querySelector<HTMLElement>('[aria-current="page"], [data-elegido]')
    const caja = nav?.closest('header')?.parentElement
    if (!nav || !elegido || !caja) return setPozo(null)
    const medirPozo = () => {
      const a = elegido.getBoundingClientRect()
      const c = caja.getBoundingClientRect()
      // En píxeles enteros: el borde del pozo y el hueco del encabezado tienen que caer justo en el mismo lugar
      setPozo(a.width ? { izquierda: Math.round(a.left - c.left), ancho: Math.round(a.width) } : null)
    }
    medirPozo()
    const ro = new ResizeObserver(medirPozo)
    ro.observe(caja)
    return () => ro.disconnect()
  }, [enlaceWeb])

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
      {/* Tablet y web, al bajar: vidrio sin color (desenfoque de 18 px) en el último píxel del encabezado, y la
          sombra suave. Va detrás del encabezado, que lo tapa arriba y lo deja ver solo en ese píxel. En web reemplaza
          a la línea marino de abajo (11/12/2026) */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 hidden h-[9px] shadow-[0_6px_18px_rgb(1_16_35/0.09)] backdrop-blur-[18px] transition-opacity duration-200 md:block ${
          vidrioAbajo ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {pozo && (
        <PozoBarra
          sombra={vidrioAbajo}
          izquierda={pozo.izquierda}
          ancho={pozo.ancho}
          className="hidden lg:block"
          style={{ left: pozo.izquierda, width: pozo.ancho }}
        />
      )}
      {/* El encabezado no lleva la línea de abajo: en el celular desde el 29/11/2026, en web desde el 11/12/2026. En el celular, en el Inicio va sobre la crema del hero, también al bajar; en las demás páginas, al bajar toma una sombra suave. En tablet, ver arriba */}
      <header
        className={`relative z-20 bg-blanco transition-[box-shadow,background-color] duration-200 ${
          enInicio
            ? sobreHero
              ? 'max-lg:bg-crema'
              : ''
            : bajo
              ? 'max-md:shadow-[0_6px_18px_rgb(1_16_35/0.09)]'
              : ''
        } ${vidrioAbajo ? 'md:[mask-image:linear-gradient(to_bottom,#000_calc(100%-2px),transparent)]' : ''}`}
        style={vidrioAbajo && pozo ? mascaraConPozo(pozo) : undefined}
      >
        {/* Web */}
        <div className="contenedor hidden items-center justify-between gap-4 py-2 lg:flex">
          <LinkInicio className="text-marino">
            <LogoApilado tamano={40} className="block" luz />
          </LinkInicio>
          {/* Cinco links directos, sin desplegables (3/12/2026): las opciones de cada uno están en su página */}
          <nav ref={navWeb} aria-label="Principal" className="flex gap-7 text-marino-menu">
            {MENU_WEB.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                aria-current={ruta === e.href ? 'page' : undefined}
                data-elegido={enlaceWeb === e.href ? '' : undefined}
                className="flex min-h-12 items-center text-[13px] font-extrabold tracking-[0.08em] uppercase no-underline hover:text-acento-hover"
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
            // Encima de la página, sin empujarla: tapa la línea del encabezado y la repite abajo. Toma el color
            // que tenga el encabezado en ese momento (crema sobre el hero del Inicio, blanco en el resto)
            <div
              className={`absolute inset-x-0 top-full z-10 border-b-[3px] border-marino px-4 pb-3 shadow-[0_16px_24px_rgb(1_16_35/0.18)] md:px-6 ${enInicio && sobreHero ? 'bg-crema' : 'bg-blanco'}`}
            >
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

/**
 * Con el pozo, el borde que se esfuma en los 2 px de abajo del encabezado tiene un hueco justo sobre la curva:
 * ahí el borde lo dibuja el pozo, que lo lleva hundido con la curva. Si quedaban los dos, se pisaban en las
 * puntas de la curva y se veía un corte (14/12/2026): es un solo borde, que se deforma con la curva.
 */
function mascaraConPozo({ izquierda, ancho }: { izquierda: number; ancho: number }): CSSProperties {
  const { desde, hasta } = huecoDelPozo(izquierda, ancho)
  const curva = hasta - desde
  const capas =
    'linear-gradient(to bottom,#000 calc(100% - 2px),transparent), linear-gradient(#000,#000)'
  return {
    maskImage: capas,
    WebkitMaskImage: capas,
    maskSize: `100% 100%, ${curva}px 2px`,
    WebkitMaskSize: `100% 100%, ${curva}px 2px`,
    maskPosition: `0 0, ${desde}px 100%`,
    WebkitMaskPosition: `0 0, ${desde}px 100%`,
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskComposite: 'subtract',
    WebkitMaskComposite: 'source-out',
  }
}

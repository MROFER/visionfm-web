import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import React from 'react'

import { BarraSuperior } from '@/sitio/componentes/globales/BarraSuperior'
import { DatosDeLaRadio } from '@/sitio/componentes/globales/DatosDeLaRadio'
import { Encabezado } from '@/sitio/componentes/globales/Encabezado'
import { Pie } from '@/sitio/componentes/globales/Pie'
import { MiniReproductor } from '@/sitio/componentes/reproductor/MiniReproductor'
import { Radio } from '@/sitio/componentes/reproductor/Radio'
import {
  notasParaLaCinta,
  obtenerAjustes,
  obtenerExcepciones,
  obtenerGrilla,
  obtenerSecciones,
} from '@/sitio/datos'
import { obtenerClima } from '@/sitio/datos/clima'
import { OPEN_GRAPH, urlDelSitio } from '@/sitio/lib/compartir'
import { marcaDeTiempo } from '@/sitio/lib/fecha'
import { sePuedeIndexar } from '@/sitio/seo/indexacion'

import './estilos.css'

// Tipografías servidas desde el sitio: un archivo variable por familia, solo el alfabeto latino.
// Newsreader no se carga: el logo va en trazos (src/sitio/marca.ts).
const titulos = localFont({
  src: './fuentes/libre-franklin.woff2',
  weight: '500 800',
  variable: '--fuente-titulos',
  display: 'swap',
})
// Inter Tight: solo el título del hero del Inicio
const destacada = localFont({
  src: './fuentes/inter-tight.woff2',
  weight: '100 900',
  variable: '--fuente-destacada',
  display: 'swap',
})
// Montserrat: solo el título del hero del Inicio en el celular ("La radio de Fray Bentos siempre con vos")
const heroCelular = localFont({
  src: './fuentes/montserrat.woff2',
  weight: '100 900',
  variable: '--fuente-hero-celular',
  display: 'swap',
})
const cuerpo = localFont({
  src: './fuentes/public-sans.woff2',
  weight: '400 800',
  variable: '--fuente-cuerpo',
  display: 'swap',
})
// Playfair Display y DM Sans: solo el reproductor de entrevistas de web (13/12/2026). No se precargan,
// así no se bajan en el resto del sitio ni en el celular, que no las usa
const entrevistaTitulo = localFont({
  src: [
    { path: './fuentes/playfair-display.woff2', weight: '700', style: 'normal' },
    { path: './fuentes/playfair-display-italica.woff2', weight: '700', style: 'italic' },
  ],
  variable: '--fuente-entrevista-titulo',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
})
const entrevista = localFont({
  src: './fuentes/dm-sans.woff2',
  weight: '400 600',
  variable: '--fuente-entrevista',
  display: 'swap',
  preload: false,
})

// Se arma en cada pedido con los datos de la caché de Next (src/sitio/datos): así el build de Docker no
// necesita la base. Cloudflare guarda el HTML delante del servidor (docs/02-trd.md, sección 5).
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  // Las imágenes y links de la vista previa al compartir salen con este dominio
  metadataBase: urlDelSitio(),
  title: { default: 'Visión FM 96.5', template: '%s · Visión FM 96.5' },
  description: 'Radio, noticias y Cinevisión desde Fray Bentos.',
  openGraph: OPEN_GRAPH,
  twitter: { card: 'summary_large_image' },
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }], apple: '/marca/icono-circular-180.png' },
  alternates: { types: { 'application/rss+xml': '/rss.xml' } },
  // Hasta el lanzamiento, ningún entorno se indexa (docs/02-trd.md, sección 2)
  robots: sePuedeIndexar() ? { index: true, follow: true } : { index: false, follow: false },
}

export const viewport: Viewport = { themeColor: '#011023' }

export default async function SitioLayout({ children }: { children: React.ReactNode }) {
  const [ajustes, secciones, grilla, excepciones, notasCinta, clima] = await Promise.all([
    obtenerAjustes(),
    obtenerSecciones(),
    obtenerGrilla(),
    obtenerExcepciones(),
    notasParaLaCinta(2),
    obtenerClima(),
  ])
  return (
    <html
      lang="es-UY"
      className={`${titulos.variable} ${destacada.variable} ${heroCelular.variable} ${cuerpo.variable} ${entrevistaTitulo.variable} ${entrevista.variable}`}
    >
      <body>
        <Radio
          streamUrl={ajustes.streamUrl}
          grilla={grilla}
          excepciones={excepciones}
          ahoraInicial={marcaDeTiempo()}
        >
          <a
            href="#contenido"
            className="etiqueta sr-only rounded-[3px] bg-tinta p-3 text-blanco focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
          >
            Saltar al contenido
          </a>
          {/* Barra de estado y navegación quedan fijas arriba al bajar */}
          <div className="sticky top-0 z-40">
            <BarraSuperior telefono={ajustes.telefono} cinta={{ notas: notasCinta, clima }} />
            <Encabezado
              telefono={ajustes.telefono}
              cinta={{ notas: notasCinta, clima }}
            />
          </div>
          <div id="contenido">{children}</div>
          <Pie ajustes={ajustes} secciones={secciones} />
          <DatosDeLaRadio ajustes={ajustes} />
          <MiniReproductor />
        </Radio>
      </body>
    </html>
  )
}

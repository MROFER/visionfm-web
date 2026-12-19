import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'

import { Casillas, Fila, Formulario, Seleccion, Texto } from '@/sitio/componentes/formularios/Formulario'
import { PaginaFormulario, Pasos } from '@/sitio/componentes/formularios/PaginaFormulario'
import { obtenerAjustes } from '@/sitio/datos'
import { obtenerInstitucional } from '@/sitio/datos/institucional'
import { DONDE_ANUNCIAR, PLAZOS, PRESUPUESTOS } from '@/sitio/formularios/campos'

export const metadata: Metadata = {
  title: 'Pedir tarifas',
  description: 'Tu marca en la radio, en el sitio y en el cine de Fray Bentos. Pedí las tarifas de publicidad de Visión.',
}

// Pedir tarifas (design/LEEME.md, sección 7). El kit comercial se descarga de /api/kit-comercial.
export default async function PedirTarifas() {
  const [ajustes, inst] = await Promise.all([obtenerAjustes(), obtenerInstitucional()])
  return (
    <PaginaFormulario
      ajustes={ajustes}
      miga="Publicidad"
      titulo="Pedir tarifas"
      // El texto de «Publicidad» que se carga en el panel; antes iba en Institucional (3/12/2026)
      bajada={
        inst.publicidad ? (
          <RichText data={inst.publicidad} />
        ) : (
          <p>
            Tu marca en la radio, en el sitio y en el cine de Fray Bentos. Contanos qué necesitás y te mandamos el kit
            comercial.
          </p>
        )
      }
      lateral={
        <>
          <Pasos
            pasos={[
              { titulo: 'Contanos qué buscás', texto: 'Elegí dónde querés anunciar y dejanos los datos de tu empresa.' },
              { titulo: 'Te mandamos el kit comercial', texto: 'Con tarifas, formatos y audiencias, a tu email.' },
              { titulo: 'Armamos tu campaña', texto: 'El área comercial te acompaña para elegir la mejor combinación.' },
            ]}
          />
          {inst.hayKitComercial && (
            <div className="flex flex-col gap-1.5 rounded-[14px] bg-tinta p-5 text-blanco md:p-6">
              <span className="text-[11px] font-extrabold tracking-[0.12em] text-vivo-claro uppercase">¿Lo necesitás ya?</span>
              <span className="font-titulos text-xl leading-tight font-bold md:text-[22px]">Descargá el kit comercial</span>
              <span className="text-sm text-oscuro-1">PDF con formatos y tarifas vigentes.</span>
              {/* Descarga de un archivo, no una página: va con <a> (la regla se confunde por la ruta [...ruta]) */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/api/kit-comercial"
                className="mt-3 flex min-h-11 items-center justify-center gap-2 self-stretch rounded-[8px] bg-blanco px-4 text-sm font-bold text-tinta no-underline hover:bg-suave md:self-start"
              >
                Descargar PDF <span aria-hidden>↓</span>
              </a>
            </div>
          )}
        </>
      }
    >
      <Formulario tipo="tarifas" boton="Pedir tarifas" turnstile={process.env.TURNSTILE_SITE_KEY}>
        <Casillas nombre="donde" etiqueta="¿Dónde querés anunciar?" opciones={DONDE_ANUNCIAR} />
        <Fila>
          <Texto nombre="empresa" etiqueta="Empresa o marca" autoComplete="organization" />
          <Texto nombre="rubro" etiqueta="Rubro" opcional />
          <Texto nombre="nombre" etiqueta="Nombre de contacto" autoComplete="name" />
          <Texto nombre="email" etiqueta="Email" tipo="email" autoComplete="email" />
          <Texto nombre="telefono" etiqueta="Teléfono" tipo="tel" autoComplete="tel" />
          <Seleccion nombre="presupuesto" etiqueta="Presupuesto mensual estimado" opciones={PRESUPUESTOS} />
        </Fila>
        <Seleccion nombre="plazo" etiqueta="¿Cuándo querés empezar?" opciones={PLAZOS} />
        <Texto nombre="mensaje" etiqueta="Mensaje" opcional lineas={5} placeholder="Producto, fechas, público al que querés llegar…" />
      </Formulario>
    </PaginaFormulario>
  )
}

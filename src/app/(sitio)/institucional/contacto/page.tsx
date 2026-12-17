import type { Metadata } from 'next'

import { Adjunto, Fila, Formulario, Seleccion, Texto } from '@/sitio/componentes/formularios/Formulario'
import { PaginaFormulario } from '@/sitio/componentes/formularios/PaginaFormulario'
import { IconoFlecha } from '@/sitio/componentes/ui/iconos'
import { Redes } from '@/sitio/componentes/ui/Redes'
import { obtenerAjustes } from '@/sitio/datos'
import { MOTIVOS } from '@/sitio/formularios/campos'
import { linkWhatsapp } from '@/sitio/navegacion'

export const metadata: Metadata = {
  title: 'Contacto',
  description: '¿Tenés una noticia, un aviso o querés salir al aire? Escribile a Visión FM 96.5.',
}

// Contacto (design/LEEME.md, sección 7)
export default async function Contacto() {
  const ajustes = await obtenerAjustes()
  return (
    <PaginaFormulario
      ajustes={ajustes}
      titulo="Contacto"
      bajada={<p>¿Tenés una noticia, un aviso o querés salir al aire? Escribinos y te respondemos a la brevedad.</p>}
      lateral={
        <section aria-labelledby="titulo-canales" className="flex flex-col gap-4 rounded-[14px] bg-suave p-5 md:p-6">
          <h2 id="titulo-canales" className="m-0 text-[11px] font-extrabold tracking-[0.12em] text-meta uppercase md:text-xs">
            También por acá
          </h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {ajustes.whatsapp && (
              <Canal href={linkWhatsapp(ajustes.whatsapp)} titulo="WhatsApp" detalle="Lo más rápido para noticias y avisos" />
            )}
            {ajustes.telefono && (
              <Canal
                href={`tel:${ajustes.telefono.replace(/\D/g, '')}`}
                titulo="Llamá a la radio"
                detalle={ajustes.telefono}
              />
            )}
            {ajustes.email && <Canal href={`mailto:${ajustes.email}`} titulo="Email" detalle={ajustes.email} />}
          </ul>
          {ajustes.direccion && (
            <p className="m-0 text-sm leading-[1.5] text-texto-2">
              <span className="font-semibold text-tinta">Estudio:</span> {ajustes.direccion}
            </p>
          )}
          <Redes ajustes={ajustes} claro className="flex" />
        </section>
      }
    >
      <Formulario tipo="contacto" boton="Enviar mensaje" turnstile={process.env.TURNSTILE_SITE_KEY}>
        <Fila>
          <Texto nombre="nombre" etiqueta="Nombre" autoComplete="name" />
          <Texto nombre="email" etiqueta="Email" tipo="email" autoComplete="email" />
        </Fila>
        <Seleccion nombre="motivo" etiqueta="Motivo" opciones={MOTIVOS} />
        <Texto nombre="mensaje" etiqueta="Mensaje" lineas={5} />
        <Adjunto texto="Elegí un archivo: foto, audio, video o documento · hasta 10 MB" />
      </Formulario>
    </PaginaFormulario>
  )
}

/** Un canal de contacto: una fila blanca redondeada que se levanta un poco al pasar el mouse. */
function Canal({ href, titulo, detalle }: { href: string; titulo: string; detalle: string }) {
  return (
    <li>
      <a
        href={href}
        className="group flex items-center justify-between gap-3 rounded-[10px] border border-linea bg-blanco px-4 py-3 text-tinta no-underline transition-[translate,box-shadow] duration-200 hover:-translate-y-px hover:shadow-[0_3px_8px_rgb(1_16_35/0.07)] motion-reduce:hover:translate-y-0"
      >
        <span className="flex min-w-0 flex-col">
          <span className="text-[15px] font-bold">{titulo}</span>
          <span className="truncate text-[13px] text-meta">{detalle}</span>
        </span>
        <span className="shrink-0 text-meta transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-acento">
          <IconoFlecha />
        </span>
      </a>
    </li>
  )
}

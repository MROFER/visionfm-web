import Link from 'next/link'

import type { TarjetaNota } from '../../datos/formas'
import { linkWhatsapp } from '../../navegacion'
import { IconoChevron, IconoFlecha, IconoWhatsappColor } from '../ui/iconos'
import { NotaChica, NotaDestacada } from '../ui/TarjetaNota'
import { BotonOscuro, TituloSeccion } from '../ui/TituloSeccion'

const MENSAJE_WHATSAPP = 'Hola, quiero recibir las noticias de Visión FM 96.5 en mi WhatsApp.'

/**
 * Noticias del Inicio: destacada grande y cuatro chicas (2×2 en web, lista en el celular). En web, sin la tira
 * de secciones, y la foto de la destacada termina a la altura de las fotos de abajo (boceto del 10/12/2026). En tablet, como
 * la página de Noticias: la destacada a todo el ancho y las otras de a dos (boceto del 10/12/2026). En el celular,
 * según el boceto del 8/12/2026: título con bajada y sin la tira de secciones, botón naranja "Ver todas las
 * noticias" y debajo el aviso para recibirlas por WhatsApp.
 */
export function NoticiasInicio({
  destacada,
  resto,
  whatsapp,
}: {
  destacada: TarjetaNota | null
  resto: TarjetaNota[]
  whatsapp: string
}) {
  return (
    <section className="contenedor pt-7 pb-6 lg:border-b lg:border-linea lg:pt-14 lg:pb-10">
      <TituloSeccion titulo="Noticias" bajada="Las noticias más relevantes en un solo lugar." limpioEnCelular grandeEnTablet>
        <BotonOscuro href="/noticias" className="hidden lg:flex">
          Todas las noticias
        </BotonOscuro>
        <Link href="/noticias" className="etiqueta pb-1 tracking-[0.08em] whitespace-nowrap no-underline lg:hidden">
          Ver todas
        </Link>
      </TituloSeccion>
      {destacada ? (
        <div className="md:grid md:grid-cols-2 md:max-lg:gap-x-6 md:max-lg:gap-y-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_calc((100%-96px)/4)_calc((100%-96px)/4)] lg:gap-x-3 lg:gap-y-0 lg:[&>article:nth-of-type(n+3)]:mt-6">
          <div className="mt-[18px] border-b border-linea pb-4 md:col-span-2 md:pb-6 lg:col-span-1 lg:row-span-4 lg:mt-0 lg:grid lg:grid-rows-subgrid lg:border-0 lg:pb-0">
            <NotaDestacada nota={destacada} prioridad />
          </div>
          {resto.slice(0, 4).map((n) => (
            <NotaChica key={n.id} nota={n} />
          ))}
        </div>
      ) : (
        <p className="py-8 text-texto-2">Todavía no hay noticias publicadas.</p>
      )}
      <Link
        href="/noticias"
        className="etiqueta mt-4 flex min-h-[46px] items-center justify-center gap-2 rounded-[3px] bg-acento text-blanco no-underline hover:bg-acento-hover md:mt-8 lg:hidden"
      >
        Ver todas las noticias
        <IconoFlecha />
      </Link>
      {whatsapp && (
        <a
          href={`${linkWhatsapp(whatsapp)}?text=${encodeURIComponent(MENSAJE_WHATSAPP)}`}
          className="mt-3 flex items-center gap-3 rounded-[3px] bg-suave p-3 no-underline hover:bg-linea lg:hidden"
        >
          <IconoWhatsappColor className="shrink-0" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-titulos text-[15px] leading-[1.2] font-bold">Recibí las noticias en tu WhatsApp</span>
            <span className="text-[13px] text-texto-2">Suscribite y enterate primero.</span>
          </span>
          <IconoChevron className="shrink-0 text-meta" />
        </a>
      )}
    </section>
  )
}

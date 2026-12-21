import Link from 'next/link'

import type { SeccionMenu } from '../../navegacion'
import { CintaConMas } from './CintaConMas'
import { FILA_PESTANAS, Recuadro } from './Recuadro'

/**
 * Tira de secciones de Noticias. En el celular se desliza de costado, con el mismo "+" de las pestañas
 * de Entrevistas (CintaConMas). Con `todas` es la de la página
 * Noticias: suma "Todas" al principio, una línea negra arriba y las no elegidas van más finas.
 */
export function TiraSecciones({
  secciones,
  actual,
  todas = false,
}: {
  secciones: SeccionMenu[]
  actual?: string
  todas?: boolean
}) {
  const enlaces = todas ? [{ nombre: 'Todas', slug: '', href: '/noticias' }] : []
  enlaces.push(...secciones.map((s) => ({ ...s, href: `/noticias/${s.slug}` })))
  const elegida = todas ? (actual ?? '') : actual
  return (
    <CintaConMas
      etiqueta="Secciones de noticias"
      etiquetaMas="Ver más secciones"
      claseNav={`flex overflow-x-auto md:flex-wrap ${FILA_PESTANAS} md:overflow-visible ${
        todas
          ? 'md:relative md:before:absolute md:before:inset-x-3 md:before:top-0 md:before:h-px md:before:bg-tinta'
          : 'md:gap-x-1'
      }`}
    >
      {enlaces.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          // Filtrar no lleva al principio de la página: queda donde estaba leyendo (21/12/2026)
          scroll={false}
          aria-current={elegida === s.slug ? 'page' : undefined}
          className={`relative isolate flex min-h-11 shrink-0 items-center px-3 text-xs tracking-[0.08em] uppercase no-underline hover:text-acento md:text-[13px] ${
            elegida === s.slug ? 'font-extrabold' : todas ? 'font-semibold' : 'font-extrabold'
          }`}
        >
          <span>{s.nombre}</span>
          {elegida === s.slug && <Recuadro />}
        </Link>
      ))}
    </CintaConMas>
  )
}

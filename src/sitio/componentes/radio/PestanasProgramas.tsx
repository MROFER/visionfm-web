'use client'

import Link from 'next/link'
import { useState } from 'react'

import { CintaConMas } from '../ui/CintaConMas'
import { FILA_PESTANAS, Recuadro } from '../ui/Recuadro'

export type Pestana = { nombre: string; href: string; elegida: boolean }

/** Cuántos programas se ven en web antes del "+ Ver más" (además de "Todos"). */
const VISIBLES = 6

/**
 * Pestañas de programas de Entrevistas. En el celular es la cinta con el "+" (CintaConMas); en web, si
 * son muchas, se ven las primeras y el resto se despliega con "+ Ver más".
 */
export function PestanasProgramas({ pestanas }: { pestanas: Pestana[] }) {
  const elegida = pestanas.findIndex((p) => p.elegida)
  // Si la elegida está entre las de más, arranca desplegado para que se vea cuál es
  const [abiertas, setAbiertas] = useState(elegida > VISIBLES)
  const sobran = pestanas.length - 1 - VISIBLES
  return (
    <CintaConMas
      etiqueta="Programas"
      etiquetaMas="Ver más programas"
      className="mb-4 md:mb-7"
      claseNav={`flex overflow-x-auto md:flex-wrap md:gap-x-1 md:overflow-visible ${FILA_PESTANAS}`}
    >
      {pestanas.map((p, i) => (
        <Link
          key={p.href}
          href={p.href}
          // Filtrar no lleva al principio de la página: queda donde estaba leyendo (21/12/2026)
          scroll={false}
          aria-current={p.elegida ? 'page' : undefined}
          className={`relative isolate flex min-h-11 shrink-0 items-center px-3 text-xs tracking-[0.08em] uppercase no-underline hover:text-acento md:min-h-12 md:text-sm ${
            p.elegida ? 'font-extrabold' : 'font-semibold'
          } ${!abiertas && i > VISIBLES ? 'md:hidden' : ''}`}
        >
          <span>{p.nombre}</span>
          {p.elegida && <Recuadro />}
        </Link>
      ))}
      {sobran > 0 && (
        <button
          type="button"
          aria-expanded={abiertas}
          onClick={() => setAbiertas(!abiertas)}
          className="hidden min-h-12 shrink-0 cursor-pointer items-center px-3 text-sm font-extrabold tracking-[0.08em] text-acento uppercase hover:text-acento-hover md:flex"
        >
          {abiertas ? '− Ver menos' : `+ Ver más (${sobran})`}
        </button>
      )}
    </CintaConMas>
  )
}

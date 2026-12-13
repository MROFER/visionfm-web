'use client'

import Link from 'next/link'
import { useState } from 'react'

import { CintaConMas } from '../ui/CintaConMas'

export type Pestana = { nombre: string; href: string; elegida: boolean }

/** Cuántos programas se ven en web antes del "+ Ver más" (además de "Todos"). */
const VISIBLES = 6

/**
 * Pestañas de programas de Entrevistas. En el celular es la cinta con el "+" (CintaConMas); en web, si
 * son muchas, se ven las primeras y el resto se despliega con "+ Ver más".
 */
/**
 * La marca de la elegida (13/12/2026): la línea de acento con un pocito hacia abajo en el medio, como un pozo
 * de gravedad que además tira un poco la palabra para abajo.
 */
function Pozo() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 text-acento">
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-current" />
      <svg
        width="26"
        height="7"
        viewBox="0 0 26 7"
        className="absolute top-full left-1/2 -translate-x-1/2"
        fill="currentColor"
      >
        <path d="M0 0C7 0 9 7 13 7S19 0 26 0Z" />
      </svg>
    </span>
  )
}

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
      // La línea gris va 8 px más arriba del borde: ese lugar es para el pocito de la elegida, que si no la
      // cinta del celular (con scroll de costado) lo cortaría
      claseNav="-mb-2 flex gap-5 overflow-x-auto bg-[linear-gradient(var(--color-linea),var(--color-linea))] bg-[length:100%_1px] bg-[position:0_calc(100%-8px)] bg-no-repeat pb-2 md:flex-wrap md:gap-x-7 md:overflow-visible"
    >
      {pestanas.map((p, i) => (
        <Link
          key={p.href}
          href={p.href}
          aria-current={p.elegida ? 'page' : undefined}
          className={`relative flex min-h-11 shrink-0 items-center text-xs tracking-[0.08em] uppercase no-underline hover:text-acento md:min-h-12 md:text-sm ${
            p.elegida ? 'font-extrabold' : 'font-semibold'
          } ${!abiertas && i > VISIBLES ? 'md:hidden' : ''}`}
        >
          <span className={p.elegida ? 'translate-y-[3px]' : undefined}>{p.nombre}</span>
          {p.elegida && <Pozo />}
        </Link>
      ))}
      {sobran > 0 && (
        <button
          type="button"
          aria-expanded={abiertas}
          onClick={() => setAbiertas(!abiertas)}
          className="hidden min-h-12 shrink-0 cursor-pointer items-center text-sm font-extrabold tracking-[0.08em] text-acento uppercase hover:text-acento-hover md:flex"
        >
          {abiertas ? '− Ver menos' : `+ Ver más (${sobran})`}
        </button>
      )}
    </CintaConMas>
  )
}

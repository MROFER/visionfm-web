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
 * La marca de la elegida (13/12/2026): la línea de acento baja en el medio y vuelve a subir, como un pozo de
 * gravedad (la neon wave de la referencia del 13/12, al revés), y tira un poco la palabra para abajo.
 */
function Pozo() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-x-0 top-full text-acento">
      {/* La línea recta a los costados y, en el medio, la curva que baja y vuelve a subir */}
      <span className="absolute top-0 left-0 h-[3px] w-[calc(50%-27px)] -translate-y-full rounded-l-full bg-current" />
      <span className="absolute top-0 right-0 h-[3px] w-[calc(50%-27px)] -translate-y-full rounded-r-full bg-current" />
      <svg
        width="56"
        height="11"
        viewBox="0 0 56 11"
        className="absolute -top-[3px] left-1/2 -translate-x-1/2 overflow-visible"
      >
        <path
          d="M0 1.5C10 1.5 13 9 28 9S46 1.5 56 1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
        />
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
          <span className={p.elegida ? 'translate-y-1' : undefined}>{p.nombre}</span>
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

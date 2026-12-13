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
 * La marca de la elegida (boceto del 13/12/2026, dos opciones sobre las referencias "neon wave" y "liquid
 * glass"). `MARCA` elige cuál va.
 */
const MARCA: 'pozo' | 'vidrio' = 'pozo'

/**
 * Pozo: la línea de acento baja en una curva honda en el medio y vuelve a subir, como un pozo de gravedad
 * (la neon wave, al revés), y tira la palabra para abajo. Debajo de la curva se tapa la línea gris, que si
 * no la cruzaría por arriba.
 */
function Pozo() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-x-0 top-full text-acento">
      <span className="absolute top-0 left-0 h-[3px] w-[calc(50%-36px)] -translate-y-full rounded-l-full bg-current" />
      <span className="absolute top-0 right-0 h-[3px] w-[calc(50%-36px)] -translate-y-full rounded-r-full bg-current" />
      <span className="absolute top-0 left-1/2 h-[3px] w-[72px] -translate-x-1/2 -translate-y-full bg-blanco" />
      <svg
        width="72"
        height="20"
        viewBox="0 0 72 20"
        className="absolute -top-[3px] left-1/2 -translate-x-1/2 overflow-visible"
      >
        <path
          d="M0 1.5C17 1.5 20 17 36 17S55 1.5 72 1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
        />
      </svg>
    </span>
  )
}

/** Vidrio: una pastilla de vidrio esmerilado detrás de la palabra, como el "liquid glass". */
function Vidrio() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -inset-x-3.5 inset-y-1.5 -z-10 rounded-full border border-blanco bg-[linear-gradient(180deg,rgb(255_255_255/0.95),rgb(236_234_229/0.75))] shadow-[inset_0_1px_0_rgb(255_255_255),inset_0_-1px_2px_rgb(19_22_29/0.06),0_1px_2px_rgb(19_22_29/0.08),0_6px_16px_rgb(19_22_29/0.1)] ring-1 ring-tinta/10 backdrop-blur-md"
    />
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
      // Con el pozo, la línea gris va 16 px más arriba del borde: ese lugar es para la curva, que si no la
      // cinta del celular (con scroll de costado) la cortaría
      claseNav={`isolate flex gap-5 overflow-x-auto bg-[linear-gradient(var(--color-linea),var(--color-linea))] bg-[length:100%_1px] bg-no-repeat md:flex-wrap md:gap-x-7 md:overflow-visible ${
        MARCA === 'pozo' ? '-mb-4 bg-[position:0_calc(100%-16px)] pb-4' : 'bg-bottom'
      }`}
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
          <span className={p.elegida && MARCA === 'pozo' ? 'translate-y-1.5' : undefined}>
            {p.nombre}
          </span>
          {p.elegida && (MARCA === 'pozo' ? <Pozo /> : <Vidrio />)}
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

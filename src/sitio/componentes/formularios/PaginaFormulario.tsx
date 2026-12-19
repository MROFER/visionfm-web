import type { AjustesSitio } from '../../datos'
import { CabeceraInstitucional } from '../institucional/CabeceraInstitucional'
import { LateralFijo } from './LateralFijo'

/**
 * Armazón de Quiero sumarme, Enviá tu música, Pedir tarifas y Contacto (design/LEEME.md, sección 7):
 * publicidad, ruta, título y bajada; debajo, la columna lateral y el formulario. Desde el 17/12/2026, sin la
 * raya negra: el formulario va en una tarjeta blanca con esquinas redondeadas, borde gris perla y sombra
 * suave, como las puertas de Institucional, y la columna lateral en un recuadro crema.
 */
export function PaginaFormulario({
  ajustes,
  miga,
  titulo,
  bajada,
  lateral,
  children,
}: {
  ajustes: AjustesSitio
  /** Nombre de la página en la ruta; sin él no hay ruta (Contacto) */
  miga?: string
  titulo: string
  bajada: React.ReactNode
  lateral: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <main className="pb-10 md:pb-20">
      <CabeceraInstitucional ajustes={ajustes} miga={miga} titulo={titulo} bajada={bajada} />
      <div className="contenedor">
        <div className="mt-6 flex flex-col-reverse gap-5 md:mt-10 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,300px)] md:items-start md:gap-x-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-x-10">
          <div className="min-w-0 rounded-[14px] border border-linea bg-blanco p-4 shadow-[0_2px_6px_rgb(1_16_35/0.05),0_12px_32px_rgb(1_16_35/0.06)] sm:p-6 md:p-8 lg:p-10">
            {children}
          </div>
          <LateralFijo>{lateral}</LateralFijo>
        </div>
      </div>
    </main>
  )
}

/** "Cómo funciona": los pasos en un recuadro crema, con el número en un círculo blanco. */
export function Pasos({ pasos }: { pasos: { titulo: string; texto: string }[] }) {
  return (
    <section aria-labelledby="titulo-pasos" className="rounded-[14px] bg-suave p-5 md:p-6">
      <h2 id="titulo-pasos" className="m-0 mb-4 text-[11px] font-extrabold tracking-[0.12em] text-meta uppercase md:text-xs">
        Cómo funciona
      </h2>
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {pasos.map((p, i) => (
          <li key={p.titulo} className="flex gap-3.5">
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-linea bg-blanco text-sm font-bold text-acento shadow-[0_1px_2px_rgb(1_16_35/0.06)]"
            >
              {i + 1}
            </span>
            <span className="flex flex-col gap-0.5 pt-1">
              <span className="font-titulos text-base leading-tight font-bold md:text-[17px]">{p.titulo}</span>
              <span className="text-sm leading-[1.55] text-texto-2">{p.texto}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

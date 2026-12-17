import type { GrupoEquipo, Integrante } from '../../datos/institucional'
import { Foto } from '../ui/Foto'

/** Las áreas del equipo, en el orden del diseño (design/LEEME.md, sección 7). */
const AREAS: { grupo: GrupoEquipo; titulo: string }[] = [
  { grupo: 'direccion', titulo: 'Dirección' },
  { grupo: 'produccion-general', titulo: 'Producción general' },
  { grupo: 'conduccion', titulo: 'Conducción' },
  { grupo: 'columnistas', titulo: 'Columnistas y colaboradores' },
  { grupo: 'tecnico', titulo: 'Equipo técnico' },
]

/**
 * El equipo en una sola grilla, en el orden de las áreas (17/12/2026): así las áreas de una o dos personas no
 * dejan filas casi vacías. Cada tarjeta lleva el área arriba del nombre, en naranja. Tarjetas blancas con
 * esquinas redondeadas, borde gris perla y sombra suave, como las puertas de Institucional: la foto arriba y
 * el nombre y el puesto abajo, sobre blanco (antes, una franja oscura con raya naranja). Sin foto, las
 * iniciales sobre el gris del diseño.
 */
export function EquipoRadio({ grupos }: { grupos: Record<GrupoEquipo, Integrante[]> }) {
  const personas = AREAS.flatMap(({ grupo, titulo }) => grupos[grupo].map((p) => ({ ...p, area: titulo })))
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-6">
      {personas.map((p) => (
        <Tarjeta key={p.id} persona={p} />
      ))}
    </ul>
  )
}

const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join('')

/** La foto 4:5 (recortada hacia arriba, donde suele estar la cara) y, debajo, el área, el nombre y el puesto. */
function Tarjeta({ persona }: { persona: Integrante & { area: string } }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-[12px] border border-linea bg-blanco shadow-[0_2px_6px_rgb(1_16_35/0.05),0_8px_20px_rgb(1_16_35/0.05)]">
      <span className="relative block aspect-[4/5] overflow-hidden bg-sin-foto">
        <Foto
          imagen={persona.foto}
          sizes="(min-width: 1024px) 292px, (min-width: 640px) 32vw, 50vw"
          textoSinFoto={iniciales(persona.nombre)}
          className="absolute inset-0 size-full object-[center_30%] font-titulos text-[40px]! font-bold! text-meta/60 md:text-[56px]!"
        />
      </span>
      <span className="flex flex-col gap-0.5 px-3 pt-2.5 pb-3 md:gap-1 md:px-4 md:pt-3.5 md:pb-4">
        <span className="text-[10px] font-extrabold tracking-[0.12em] text-acento uppercase md:text-[11px]">
          {persona.area}
        </span>
        <span className="font-titulos text-[15px] leading-tight font-bold md:text-lg">{persona.nombre}</span>
        {/* El puesto, si dice algo más que el área */}
        {persona.rol.toLowerCase() !== persona.area.toLowerCase() && (
          <span className="text-xs leading-[1.35] text-meta md:text-sm">{persona.rol}</span>
        )}
      </span>
    </li>
  )
}

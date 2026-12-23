'use client'

import { useListQuery } from '@payloadcms/ui'
import type { Where } from 'payload'

/**
 * Arriba de la lista de películas, lo que más se busca sin armar un filtro (22/12/2026). Las fechas salen
 * de las funciones publicadas (src/sitio/cinevision/fechasDePelicula.ts).
 */
const FILTROS: { id: string; nombre: string; where: (ahora: string) => Where | undefined }[] = [
  { id: 'todas', nombre: 'Todas', where: () => undefined },
  {
    id: 'cartelera',
    nombre: 'En cartelera',
    where: (ahora): Where => ({
      and: [
        { fechaEstreno: { less_than_equal: ahora } },
        { ultimaFuncion: { greater_than_equal: ahora } },
      ],
    }),
  },
  {
    id: 'proximos',
    nombre: 'Próximos estrenos',
    where: (ahora) => ({ fechaEstreno: { greater_than: ahora } }),
  },
  {
    id: 'sin',
    nombre: 'Sin funciones',
    where: (ahora): Where => ({
      // Como texto: el panel saca de la dirección los filtros con false
      or: [{ ultimaFuncion: { less_than: ahora } }, { ultimaFuncion: { exists: 'false' } }],
    }),
  },
]

/** Cuál está puesto, por la forma del filtro de la dirección. */
function cualEsta(where: unknown): string | null {
  const t = where ? JSON.stringify(where) : ''
  if (!t || t === '{}') return 'todas'
  if (t.includes('fechaEstreno') && t.includes('ultimaFuncion')) return 'cartelera'
  if (t.includes('fechaEstreno')) return 'proximos'
  if (t.includes('ultimaFuncion')) return 'sin'
  return null
}

export function FiltrosPeliculas() {
  const { query, refineListData } = useListQuery()
  const activo = cualEsta(query?.where)
  return (
    <div className="mp-filtros-rapidos" role="group" aria-label="Mostrar">
      {FILTROS.map((f) => (
        <button
          key={f.id}
          type="button"
          className={`mp-filtro-rapido${activo === f.id ? ' mp-filtro-rapido--activo' : ''}`}
          aria-pressed={activo === f.id}
          onClick={() =>
            void refineListData({ where: f.where(new Date().toISOString()) ?? {}, page: 1 })
          }
        >
          {f.nombre}
        </button>
      ))}
    </div>
  )
}

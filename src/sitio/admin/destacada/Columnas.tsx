'use client'

import { useListQuery, useTableColumns } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { transformColumnsToSearchParams } from 'payload/shared'
import { useEffect, useRef } from 'react'

/**
 * Las columnas fijas van siempre primeras y a la vista (22/12/2026), aunque alguien tenga guardada una
 * lista de antes: Payload guarda las columnas de cada usuario y eso le ganaba a las de la colección. Si
 * faltan o están en otro orden, se acomodan una vez y queda guardado así. Las de `fuera` (la columna de
 * estado de Payload, que ya está con color en otra) se apagan.
 */
export function ColumnasFijas({ fijas, fuera = [] }: { fijas: string[]; fuera?: string[] }) {
  const { columns } = useTableColumns()
  const { refineListData } = useListQuery()
  const hecho = useRef(false)

  useEffect(() => {
    if (hecho.current || !columns?.length) return
    const delante = columns.slice(0, fijas.length)
    const bien =
      fijas.every((f, i) => delante[i]?.accessor === f && delante[i]?.active) &&
      !columns.some((c) => fuera.includes(c.accessor) && c.active)
    if (bien) return
    hecho.current = true
    const existentes = fijas.filter((f) => columns.some((c) => c.accessor === f))
    const nuevas = [
      ...existentes.map((f) => ({ ...columns.find((c) => c.accessor === f)!, active: true })),
      ...columns
        .filter((c) => !fijas.includes(c.accessor))
        .map((c) => (fuera.includes(c.accessor) ? { ...c, active: false } : c)),
    ]
    void refineListData({ columns: transformColumnsToSearchParams(nuevas) })
  }, [columns, fijas, fuera, refineListData])

  return null
}

type Tono = 'verde' | 'ambar' | 'azul' | 'rojo' | 'gris'

function Etiqueta({ tono, texto, nota }: { tono: Tono; texto: string; nota?: string }) {
  return (
    <span className="mp-etiqueta-celda">
      <span className={`mp-etiqueta mp-etiqueta--${tono}`}>{texto}</span>
      {nota && <span className="mp-etiqueta-celda__nota">{nota}</span>}
    </span>
  )
}

const conCambios = (fila: Record<string, unknown>) => fila._displayStatus === 'changed'

const ESTADO_NOTA: Record<string, [Tono, string]> = {
  borrador: ['ambar', 'Borrador'],
  'en-revision': ['azul', 'En revisión'],
  devuelta: ['rojo', 'Devuelta'],
  aprobada: ['azul', 'Aprobada'],
  publicada: ['verde', 'Publicada'],
}

/** El estado de la nota en la lista, como etiqueta de color, igual que bajo el título de la ficha. */
export function EstadoNotaCelda({ cellData, rowData }: DefaultCellComponentProps) {
  const [tono, texto] = ESTADO_NOTA[String(cellData)] ?? ['gris', String(cellData ?? '')]
  const fila = rowData as Record<string, unknown>
  return (
    <Etiqueta
      tono={tono}
      texto={texto}
      nota={cellData === 'publicada' && conCambios(fila) ? 'Cambios sin publicar' : undefined}
    />
  )
}

/** El estado de una entrevista: Publicada o Borrador, con el mismo color que en la ficha. */
export function EstadoCelda({ cellData, rowData }: DefaultCellComponentProps) {
  const fila = rowData as Record<string, unknown>
  if (cellData === 'changed' || conCambios(fila))
    return <Etiqueta tono="verde" texto="Publicada" nota="Cambios sin publicar" />
  if (cellData === 'published') return <Etiqueta tono="verde" texto="Publicada" />
  return <Etiqueta tono="ambar" texto="Borrador" />
}

'use client'

import { useConfig, useListQuery, useTableColumns } from '@payloadcms/ui'
import Link from 'next/link'
import type { DefaultCellComponentProps } from 'payload'
import { transformColumnsToSearchParams } from 'payload/shared'
import { useEffect, useRef } from 'react'

/**
 * Las columnas fijas van siempre primeras y a la vista (22/12/2026), aunque alguien tenga guardada una
 * lista de antes: Payload guarda las columnas de cada usuario y eso le ganaba a las de la colección. Si
 * faltan o están en otro orden, se acomodan una vez y queda guardado así. La última fija (Estado) va
 * siempre al final de la fila. Las de `fuera` (la columna de
 * estado de Payload, que ya está con color en otra) se apagan. Con `orden`, la lista vuelve a ese orden si
 * alguien la había ordenado por otra columna (Tipos de entrada, que se ordena arrastrando).
 */
export function ColumnasFijas({
  fijas,
  fuera = [],
  orden,
}: {
  fijas: string[]
  fuera?: string[]
  orden?: string
}) {
  const { columns } = useTableColumns()
  const { query, refineListData } = useListQuery()
  const hecho = useRef(false)

  useEffect(() => {
    if (hecho.current || !columns?.length) return
    // La última fija (el estado) cierra la fila: las columnas que alguien sume van antes que ella
    const existentes = fijas.filter((f) => columns.some((c) => c.accessor === f))
    const ultima = existentes[existentes.length - 1]
    const columna = (f: string) => ({ ...columns.find((c) => c.accessor === f)!, active: true })
    const otras = columns
      .filter((c) => !fijas.includes(c.accessor))
      .map((c) => (fuera.includes(c.accessor) ? { ...c, active: false } : c))
    const nuevas = [
      ...existentes.slice(0, -1).map(columna),
      ...otras.filter((c) => c.active),
      ...(ultima ? [columna(ultima)] : []),
      ...otras.filter((c) => !c.active),
    ]
    const igual = nuevas.every(
      (c, n) => columns[n]?.accessor === c.accessor && Boolean(columns[n]?.active) === c.active,
    )
    const otroOrden = Boolean(orden) && query.sort !== orden
    if (igual && !otroOrden) return
    hecho.current = true
    // Una sola vez y todo junto: dos cambios seguidos de la lista se pisan
    void refineListData({
      ...(igual ? {} : { columns: transformColumnsToSearchParams(nuevas) }),
      ...(otroOrden ? { sort: orden } : {}),
    })
  }, [columns, fijas, fuera, orden, query.sort, refineListData])

  return null
}

export type Tono = 'verde' | 'ambar' | 'azul' | 'rojo' | 'gris'

/** El estado como etiqueta de color, con una nota abajo si hace falta. */
export function Etiqueta({ tono, texto, nota }: { tono: Tono; texto: string; nota?: string }) {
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

/** Si el programa sale en la grilla: Sí en verde, No en rojo. */
export function EnGrillaCelda({ cellData }: DefaultCellComponentProps) {
  return cellData === false ? (
    <Etiqueta tono="rojo" texto="No" />
  ) : (
    <Etiqueta tono="verde" texto="Sí" />
  )
}

/** Si a la película le quedan funciones por delante: Sí en verde (con cuántas) o No en rojo. */
export function FuncionesCelda({ cellData }: DefaultCellComponentProps) {
  const n = Number(cellData) || 0
  return n > 0 ? (
    <Etiqueta tono="verde" texto="Sí" nota={n === 1 ? '1 por delante' : `${n} por delante`} />
  ) : (
    <Etiqueta tono="rojo" texto="No" />
  )
}

/** Programas: nombre, horario y si sale en la grilla, siempre a la vista y en ese orden. */
export function ColumnasProgramas() {
  return <ColumnasFijas fijas={['nombre', 'horario', 'activo']} />
}

/** Funciones, en la vista de lista: el ID primero. */
export function ColumnasFunciones() {
  return (
    <ColumnasFijas
      fijas={['codigo', 'pelicula', 'fechaHora', 'idioma', 'formato', 'borrador']}
      fuera={['id']}
    />
  )
}

/** La fecha y hora de la función, que también lleva a su ficha, como el ID (22/12/2026). */
export function CeldaFechaFuncion({ cellData, rowData }: DefaultCellComponentProps) {
  const {
    config: { routes },
  } = useConfig()
  const id = (rowData as { id: number | string }).id
  const texto = cellData
    ? new Date(String(cellData))
        .toLocaleString('es-UY', {
          timeZone: 'America/Montevideo',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        })
        .replace(',', '')
    : ''
  return (
    <Link href={`${routes.admin}/collections/funciones/${id}`} prefetch={false}>
      {texto}
    </Link>
  )
}

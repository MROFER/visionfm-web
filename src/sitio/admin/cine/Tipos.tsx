'use client'

import { DefaultCell } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'

import { Etiqueta } from '@/sitio/admin/destacada/Columnas'

import { type Canales, notasDelTipo, textoDias, textoSeVende } from './textosTipos'

/*
 * Tipos de entrada en el panel (src/sitio/admin/cine/tiposEnElPanel.ts): el título de cada sección de la
 * ficha y las celdas de la lista.
 */

type Tipo = {
  butacas?: number | null
  pideCodigo?: boolean | null
  canales?: Canales
  enVenta?: boolean | null
  especial?: boolean | null
}

/** El título de una sección de la ficha: La entrada, Cuándo y dónde se vende, Convenio, Estado. */
export function Seccion({ titulo }: { titulo: string }) {
  return (
    <div className="field-type mp-seccion">
      <h3 className="mp-seccion__titulo">{titulo}</h3>
    </div>
  )
}

/** El nombre, que lleva a la ficha, con lo que distingue al tipo abajo en gris. */
export function CeldaNombre(props: DefaultCellComponentProps) {
  const notas = notasDelTipo(props.rowData as Tipo)
  return (
    <span className="mp-celda-nombre">
      <DefaultCell {...props} />
      {notas && <span className="mp-celda-nombre__nota">{notas}</span>}
    </span>
  )
}

/** Los de funciones especiales no miran el día: van en las funciones que los eligen. */
export function CeldaDias({ cellData, rowData }: DefaultCellComponentProps) {
  return <span>{(rowData as Tipo).especial ? 'Donde se elija' : textoDias(cellData)}</span>
}

export function CeldaSeVende({ rowData }: DefaultCellComponentProps) {
  return <span>{textoSeVende((rowData as Tipo).canales)}</span>
}

/** En venta en verde; Fuera de venta en gris. El de funciones especiales lo dice abajo. */
export function CeldaEstado({ rowData }: DefaultCellComponentProps) {
  const tipo = rowData as Tipo
  if (tipo.enVenta === false) return <Etiqueta tono="gris" texto="Fuera de venta" />
  return (
    <Etiqueta
      tono="verde"
      texto="En venta"
      nota={tipo.especial ? 'Solo en funciones especiales' : undefined}
    />
  )
}

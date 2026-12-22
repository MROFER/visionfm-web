'use client'

import { toast, useAuth, useConfig, useField } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'
import { useLaQueSale } from './sale'

export type Destacable = 'entrevistas' | 'noticias'

const AREA = { entrevistas: 'radio', noticias: 'noticias' } as const
const QUIEN = { entrevistas: 'quien publica en Radio', noticias: 'quien publica noticias' }
const QUE = { entrevistas: 'esta entrevista', noticias: 'esta nota' }

/**
 * Pide al servidor que esta sea la destacada, o ninguna con null (src/sitio/entrevistas/destacada.ts y
 * src/sitio/portada/destacada.ts).
 */
export async function elegirDestacada(
  api: string,
  coleccion: Destacable,
  id: number | string | null,
) {
  const r = await fetch(`${api}/${coleccion}/destacada`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  })
  if (!r.ok) {
    const { error } = (await r.json().catch(() => ({}))) as { error?: string }
    throw new Error(error ?? 'No se pudo cambiar la destacada.')
  }
}

export function usePuedeDestacar(coleccion: Destacable) {
  const { user } = useAuth()
  return tienePermiso(user as unknown as UsuarioConPermisos, AREA[coleccion], 'publicar')
}

const publicada = (fila: Record<string, unknown>) =>
  fila._status === 'published' || fila._displayStatus === 'changed'

/**
 * La columna de la estrella (21/12/2026): llena y amarilla en la destacada; tocar otra la pasa a esa y
 * apaga la anterior. Solo la tocan quienes publican, y solo en lo publicado: un borrador no sale destacado.
 */
function EstrellaDe({
  coleccion,
  cellData,
  rowData,
}: DefaultCellComponentProps & { coleccion: Destacable }) {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const router = useRouter()
  const puede = usePuedeDestacar(coleccion)
  const [enviando, setEnviando] = useState(false)
  const fila = rowData as Record<string, unknown>
  // Elegida a mano, o la que sale sola en Automática: siempre hay una marcada
  const elegida = Boolean(cellData)
  const sale = useLaQueSale(coleccion) === String(fila.id)
  const activa = puede && publicada(fila) && !enviando

  const titulo = !publicada(fila)
    ? 'Un borrador no se puede destacar'
    : elegida
      ? 'Destacada. Tocá para volver a la automática'
      : sale
        ? 'Automática: sale sola por ser la última. Tocá para fijarla a mano'
        : puede
          ? `Destacar ${QUE[coleccion]}`
          : `Solo ${QUIEN[coleccion]} elige la destacada`

  const tocar = async () => {
    if (!activa) return
    setEnviando(true)
    try {
      await elegirDestacada(
        `${serverURL ?? ''}${routes.api}`,
        coleccion,
        elegida ? null : (fila.id as number),
      )
      router.refresh()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <button
      type="button"
      className={`mp-estrella${elegida ? ' mp-estrella--elegida' : sale ? ' mp-estrella--auto' : ''}`}
      aria-pressed={elegida || sale}
      aria-label={titulo}
      title={titulo}
      disabled={!activa}
      onClick={() => void tocar()}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6-5.38-2.83-5.38 2.83 1.03-6L3.3 9.6l6-.9z" />
      </svg>
    </button>
  )
}

export function Estrella(props: DefaultCellComponentProps) {
  return <EstrellaDe {...props} coleccion="entrevistas" />
}

export function EstrellaPortada(props: DefaultCellComponentProps) {
  return <EstrellaDe {...props} coleccion="noticias" />
}

/** La columna del título: es la que abre la ficha, porque la estrella va primero. */
export function CeldaTitulo({ cellData, rowData, collectionSlug }: DefaultCellComponentProps) {
  const {
    config: { routes },
  } = useConfig()
  const fila = rowData as { id: number | string; entrevistado?: string; tema?: string }
  const texto = String(cellData || [fila.entrevistado, fila.tema].filter(Boolean).join(': '))
  return (
    <Link
      className="mp-celda-entrevista"
      href={`${routes.admin}/collections/${collectionSlug}/${encodeURIComponent(String(fila.id))}`}
      prefetch={false}
    >
      {texto || 'Sin título'}
    </Link>
  )
}

function Aviso({ path, texto }: { path: string; texto: string }) {
  const { value } = useField<boolean>({ path })
  if (!value) return null
  return (
    <p className="mp-dato-auto mp-dato-auto--destacada">
      <span aria-hidden="true">★</span> {texto}
    </p>
  )
}

/** En la ficha, en Dónde sale: si es la destacada, lo dice. Se cambia desde la lista. */
export function AvisoDestacada() {
  return <Aviso path="destacada" texto="Destacada en Entrevistas" />
}

export function AvisoPortada() {
  return <Aviso path="enPortada" texto="Destacada en la portada" />
}

'use client'

import { toast, useAuth, useConfig, useField } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { tienePermiso, type UsuarioConPermisos } from '@/base/permisos/permisos'

/** Pide al servidor que esta sea la destacada (o ninguna, con null): src/sitio/entrevistas/destacada.ts */
export async function elegirDestacada(api: string, id: number | string | null) {
  const r = await fetch(`${api}/entrevistas/destacada`, {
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

const publicada = (fila: Record<string, unknown>) =>
  fila._status === 'published' || fila._displayStatus === 'changed'

/**
 * La columna Destacada de la lista de Entrevistas (21/12/2026): una estrella por fila. Llena y amarilla en
 * la destacada; tocar otra la pasa a esa y apaga la anterior. Solo la tocan quienes publican en Radio, y
 * solo en las publicadas: un borrador no puede salir destacado.
 */
export function Estrella({ cellData, rowData }: DefaultCellComponentProps) {
  const { user } = useAuth()
  const {
    config: { routes, serverURL },
  } = useConfig()
  const router = useRouter()
  const [enviando, setEnviando] = useState(false)
  const fila = rowData as Record<string, unknown>
  const elegida = Boolean(cellData)
  const puede = tienePermiso(user as unknown as UsuarioConPermisos, 'radio', 'publicar')
  const activa = puede && publicada(fila) && !enviando

  const titulo = !publicada(fila)
    ? 'Un borrador no se puede destacar'
    : elegida
      ? 'Destacada. Tocá para volver a la automática'
      : puede
        ? 'Destacar esta entrevista'
        : 'Solo quien publica en Radio elige la destacada'

  const tocar = async () => {
    if (!activa) return
    setEnviando(true)
    try {
      await elegirDestacada(`${serverURL ?? ''}${routes.api}`, elegida ? null : (fila.id as number))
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
      className={`mp-estrella${elegida ? ' mp-estrella--elegida' : ''}`}
      aria-pressed={elegida}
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

/** La columna Entrevista: el título armado, y es la que abre la ficha (la estrella va primero). */
export function CeldaEntrevista({ cellData, rowData, collectionSlug }: DefaultCellComponentProps) {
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

/** En la ficha, en Dónde sale: si es la destacada, lo dice. Se cambia desde la lista. */
export function AvisoDestacada() {
  const { value } = useField<boolean>({ path: 'destacada' })
  if (!value) return null
  return (
    <p className="mp-dato-auto mp-dato-auto--destacada">
      <span aria-hidden="true">★</span> Destacada en Entrevistas
    </p>
  )
}

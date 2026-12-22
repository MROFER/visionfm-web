'use client'

import { toast, useConfig } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { ColumnasFijas } from './Columnas'
import { elegirDestacada, type Destacable } from './Estrella'

type Props = {
  coleccion: Destacable
  /** Las columnas que no se pueden sacar, en orden. */
  fijas: string[]
  fuera?: string[]
  etiqueta: string
  /** Qué sale en Automática, por ejemplo "la última publicada". */
  automatica: string
  elegida: { id: number | string; titulo: string } | null
  ultima: string | null
  puede: boolean
}

export function ModoDestacadaCliente({
  coleccion,
  fijas,
  fuera,
  etiqueta,
  automatica: cualAuto,
  elegida,
  ultima,
  puede,
}: Props) {
  const {
    config: { routes, serverURL },
  } = useConfig()
  const router = useRouter()
  // "Elegida a mano" sin estrella todavía: espera a que se toque una
  const [eligiendo, setEligiendo] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const aMano = Boolean(elegida) || eligiendo

  const automatica = async () => {
    setEligiendo(false)
    if (!elegida) return
    setEnviando(true)
    try {
      await elegirDestacada(`${serverURL ?? ''}${routes.api}`, coleccion, null)
      router.refresh()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  let texto: React.ReactNode
  if (elegida)
    texto = (
      <>
        Sale <b>{elegida.titulo}</b>. Tocá otra estrella para cambiarla.
      </>
    )
  else if (eligiendo) texto = 'Tocá la estrella de la que querés destacar.'
  else
    texto = ultima ? (
      <>
        Sale {cualAuto}: <b>{ultima}</b>.
      </>
    ) : (
      `Sale ${cualAuto}.`
    )

  return (
    <div className="mp-modo-destacada">
      <ColumnasFijas fijas={fijas} fuera={fuera} />
      <span className="mp-modo-destacada__titulo">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6-5.38-2.83-5.38 2.83 1.03-6L3.3 9.6l6-.9z" />
        </svg>
        {etiqueta}
      </span>
      <div
        className="mp-modo-destacada__opciones"
        role="radiogroup"
        aria-label="Cómo se elige la destacada"
      >
        <button
          type="button"
          role="radio"
          aria-checked={!aMano}
          disabled={!puede || enviando}
          className={`mp-modo-destacada__opcion${!aMano ? ' mp-modo-destacada__opcion--elegida' : ''}`}
          onClick={() => void automatica()}
        >
          Automática
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={aMano}
          disabled={!puede || enviando}
          className={`mp-modo-destacada__opcion${aMano ? ' mp-modo-destacada__opcion--elegida' : ''}`}
          onClick={() => setEligiendo(true)}
        >
          Elegida a mano
        </button>
      </div>
      <p className="mp-modo-destacada__texto">{texto}</p>
    </div>
  )
}

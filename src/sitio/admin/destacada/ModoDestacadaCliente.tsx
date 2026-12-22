'use client'

import { toast, useConfig } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ColumnasFijas } from './Columnas'
import { elegirDestacada, type Destacable } from './Estrella'
import { anotarLaQueSale } from './sale'

type Props = {
  coleccion: Destacable
  /** Las columnas que no se pueden sacar, en orden. */
  fijas: string[]
  fuera?: string[]
  etiqueta: string
  /** Qué sale en Automática, por ejemplo "la última publicada". */
  automatica: string
  elegida: { id: number | string; titulo: string } | null
  ultima: { id: number | string; titulo: string } | null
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
  const [enviando, setEnviando] = useState(false)
  const aMano = Boolean(elegida)
  // La estrella marcada es siempre la que sale: la elegida o, sin elegir, la última
  const queSale = elegida?.id ?? ultima?.id ?? null
  useEffect(() => anotarLaQueSale(coleccion, queSale), [coleccion, queSale])

  // Pasar a mano fija la que está saliendo; volver a Automática la suelta. Nunca queda ninguna marcada
  const cambiar = async (id: number | string | null) => {
    setEnviando(true)
    try {
      await elegirDestacada(`${serverURL ?? ''}${routes.api}`, coleccion, id)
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
  else
    texto = ultima ? (
      <>
        Sale {cualAuto}: <b>{ultima.titulo}</b>. La estrella la sigue sola.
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
          onClick={() => {
            if (elegida) void cambiar(null)
          }}
        >
          Automática
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={aMano}
          disabled={!puede || enviando}
          className={`mp-modo-destacada__opcion${aMano ? ' mp-modo-destacada__opcion--elegida' : ''}`}
          onClick={() => {
            if (!elegida && ultima) void cambiar(ultima.id)
          }}
        >
          Elegida a mano
        </button>
      </div>
      <p className="mp-modo-destacada__texto">{texto}</p>
    </div>
  )
}

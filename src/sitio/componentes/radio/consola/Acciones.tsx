'use client'

import { useState } from 'react'

import { useRadio } from '../../reproductor/Radio'

/**
 * T10: compartir la entrevista. Donde el navegador tiene el menú de compartir del sistema, lo abre; si no,
 * copia el enlace y lo avisa. El enlace es siempre el de la página de la entrevista, también desde el
 * archivo.
 */
export function CompartirEntrevista({ titulo, ruta }: { titulo: string; ruta: string }) {
  const [copiado, setCopiado] = useState(false)
  const compartir = async () => {
    const url = new URL(ruta, location.origin).href
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url })
      } catch {
        // Cerró el menú sin compartir
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      // Sin permiso para el portapapeles no hay nada que hacer
    }
  }
  return (
    <button
      type="button"
      onClick={compartir}
      aria-live="polite"
      className="inline-flex cursor-pointer items-center gap-[calc(8*var(--e))] font-medium text-[#3B3631] hover:text-[#13161D] hover:underline hover:decoration-[#F9530A]/45 hover:underline-offset-4"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[max(15px,calc(16*var(--e)))] shrink-0"
      >
        {copiado ? (
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        ) : (
          <>
            <circle cx="18" cy="5" r="2.6" />
            <circle cx="6" cy="12" r="2.6" />
            <circle cx="18" cy="19" r="2.6" />
            <path d="M8.3 10.7l7.4-4.3M8.3 13.3l7.4 4.3" />
          </>
        )}
      </svg>
      {copiado ? 'Enlace copiado' : 'Compartir'}
    </button>
  )
}

/** Si el audio de esta entrevista no carga, lo dice en la tarjeta. */
export function AvisoDelAudio({ id }: { id: number }) {
  const { entrevista } = useRadio()
  if (entrevista?.id !== id || !entrevista.error) return null
  return (
    <p
      role="alert"
      className="m-0 mt-[calc(14*var(--e))] text-[max(13px,calc(14*var(--e)))] text-[#B23A0A]"
    >
      No pudimos cargar el audio. Probá de nuevo en un rato.
    </p>
  )
}

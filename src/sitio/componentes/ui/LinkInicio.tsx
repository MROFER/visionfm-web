'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { MouseEvent, ReactNode } from 'react'

/**
 * El link del logo: siempre lleva al inicio, arriba de todo. Si ya se está en el inicio, sube hasta
 * arriba y vuelve a pedir la página (noticias y programa al aire al día), como recargarla, pero sin
 * cortar la radio que esté sonando: una recarga de verdad la apagaría.
 */
export function LinkInicio({ className, children }: { className?: string; children: ReactNode }) {
  const ruta = usePathname()
  const router = useRouter()

  const alTocar = (e: MouseEvent<HTMLAnchorElement>) => {
    // Con Ctrl, Cmd o rueda del mouse se abre en otra pestaña como cualquier link
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    // Desde otra página, el link común ya lleva al inicio arriba de todo
    if (ruta !== '/') return
    e.preventDefault()
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'auto' })
    router.refresh()
  }

  return (
    <Link href="/" className={className} aria-label="Visión FM 96.5, ir al inicio" onClick={alTocar}>
      {children}
    </Link>
  )
}

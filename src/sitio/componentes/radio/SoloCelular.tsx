'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/**
 * La página En vivo es solo del celular y la tablet (3/12/2026). En web, desde 1024 px, lleva al Inicio,
 * sin dejar la página en el historial.
 */
export function SoloCelular() {
  const router = useRouter()
  useEffect(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) router.replace('/')
  }, [router])
  return null
}

import type { ReactNode } from 'react'

import type { AjustesSitio } from '../../datos'
import { IconoSpotify, IconoYoutube } from './iconos'

// Botones a Spotify y YouTube (bocetos del 19/12/2026): pastillas blancas con el logo de cada marca en su color.
// Las entrevistas también están ahí.

/** El canal de la radio en Spotify y en YouTube, de Ajustes → Redes. */
export function canales(ajustes: AjustesSitio) {
  const url = (red: string) => ajustes.redes.find((r) => r.red === red)?.url ?? null
  return { spotify: url('spotify'), youtube: url('youtube') }
}

type Enlaces = { spotify: string | null; youtube: string | null }

function Pastilla({
  href,
  children,
  chica,
}: {
  href: string
  children: ReactNode
  chica: boolean
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-linea bg-blanco font-semibold text-tinta no-underline hover:border-tinta/30 ${
        chica ? 'min-h-9 px-3 text-[13px]' : 'min-h-11 px-4 text-[15px]'
      }`}
    >
      {children}
    </a>
  )
}

const Spotify = ({ tamano }: { tamano: number }) => (
  <span className="flex text-[#1DB954]">
    <IconoSpotify tamano={tamano} />
  </span>
)
const Youtube = ({ tamano }: { tamano: number }) => (
  <span className="flex text-[#FF0000]">
    <IconoYoutube tamano={tamano} />
  </span>
)

/** «También en» y los dos canales, chicos: debajo del título de Entrevistas y en el inicio. */
export function TambienEn({ spotify, youtube, className = '' }: Enlaces & { className?: string }) {
  if (!spotify && !youtube) return null
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-[13px] text-meta md:text-sm">También en</span>
      {spotify && (
        <Pastilla href={spotify} chica>
          <Spotify tamano={16} />
          Spotify
        </Pastilla>
      )}
      {youtube && (
        <Pastilla href={youtube} chica>
          <Youtube tamano={16} />
          YouTube
        </Pastilla>
      )}
    </div>
  )
}

/** Debajo de la tarjeta de una entrevista: «Escuchar en Spotify» y «Ver en YouTube». En el celular, uno al lado del otro. */
export function EscucharEn({ spotify, youtube }: Enlaces) {
  if (!spotify && !youtube) return null
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 md:mt-5 md:flex md:gap-2.5">
      {spotify && (
        <Pastilla href={spotify} chica={false}>
          <Spotify tamano={20} />
          <span className="md:hidden">Spotify</span>
          <span className="hidden md:inline">Escuchar en Spotify</span>
        </Pastilla>
      )}
      {youtube && (
        <Pastilla href={youtube} chica={false}>
          <Youtube tamano={20} />
          <span className="md:hidden">YouTube</span>
          <span className="hidden md:inline">Ver en YouTube</span>
        </Pastilla>
      )}
    </div>
  )
}

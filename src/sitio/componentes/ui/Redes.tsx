import type { AjustesSitio } from '../../datos'
import { linkWhatsapp } from '../../navegacion'
import {
  IconoEnlace,
  IconoFacebook,
  IconoInstagram,
  IconoSpotify,
  IconoWhatsapp,
  IconoYoutube,
} from './iconos'

const NOMBRE_RED: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
  spotify: 'Spotify',
}

// Las que no están acá (X, TikTok) van con el ícono de enlace
const ICONO_RED: Record<string, typeof IconoEnlace> = {
  instagram: IconoInstagram,
  facebook: IconoFacebook,
  youtube: IconoYoutube,
  spotify: IconoSpotify,
  whatsapp: IconoWhatsapp,
}

/** Íconos redondos de las redes de la radio, con el WhatsApp al final. Oscuro en el pie, claro en el contenido. */
export function Redes({
  ajustes,
  className,
  claro = false,
}: {
  ajustes: AjustesSitio
  className: string
  claro?: boolean
}) {
  const redes = ajustes.redes.filter((r) => r.red !== 'whatsapp')
  if (ajustes.whatsapp) redes.push({ red: 'whatsapp', url: linkWhatsapp(ajustes.whatsapp) })
  return (
    <div className={`gap-2.5 py-1.5 ${className}`}>
      {redes.map((r) => {
        const Icono = ICONO_RED[r.red] ?? IconoEnlace
        return (
          <a
            key={r.red}
            href={r.url}
            aria-label={`${NOMBRE_RED[r.red] ?? r.red} de Visión`}
            className={`flex size-11 items-center justify-center rounded-full no-underline ${
              claro
                ? 'border border-linea bg-blanco text-tinta hover:border-tinta/30 hover:text-acento'
                : 'border-2 border-oscuro-borde text-blanco hover:border-blanco'
            }`}
          >
            <Icono />
          </a>
        )
      })}
    </div>
  )
}

'use client'

import { fotoEnPantalla, type TarjetaEntrevista } from '../../datos/formas'
import { useRadio } from '../reproductor/Radio'
import { IconoPausa, IconoPlay } from '../ui/iconos'

const titulo = (e: TarjetaEntrevista) => `${e.entrevistado}: ${e.tema}`
const imagenChica = (e: TarjetaEntrevista) => {
  const f = fotoEnPantalla(e)
  return f ? (f.tamanos[0]?.url ?? f.url) : undefined
}

/** Play/pausa de una entrevista con el reproductor del sitio. Sin audio cargado no se muestra. */
export function BotonEntrevista({
  entrevista,
  className,
  tamano = 16,
}: {
  entrevista: TarjetaEntrevista
  className: string
  tamano?: number
}) {
  const { entrevista: actual, reproducirEntrevista } = useRadio()
  if (!entrevista.audio) return <span aria-hidden className={`${className} invisible`} />
  const esta = actual?.id === entrevista.id
  const sonando = esta && actual.sonando
  return (
    <button
      type="button"
      onClick={() => reproducirEntrevista({
          id: entrevista.id,
          titulo: titulo(entrevista),
          src: entrevista.audio!,
          slug: entrevista.slug,
          programa: entrevista.programa?.nombre,
          imagen: imagenChica(entrevista),
        })}
      aria-label={`${sonando ? 'Pausar' : 'Escuchar'} la entrevista a ${entrevista.entrevistado}`}
      aria-pressed={sonando}
      className={`cursor-pointer ${esta && actual.cargando ? 'animate-pulse' : ''} ${className}`}
    >
      {sonando ? <IconoPausa tamano={tamano} /> : <IconoPlay tamano={tamano} />}
    </button>
  )
}

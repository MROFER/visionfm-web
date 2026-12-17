import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

import type { BloqueEntrevista, BloqueGaleria, Medio } from '@/payload-types'
import { aImagen, type TarjetaEntrevista } from '../../datos/formas'
import { Foto } from '../ui/Foto'
import { EntrevistaEnNota } from './EntrevistaEnNota'
import { type FotoGaleria, GaleriaNota } from './GaleriaNota'

const medio = (valor: unknown) => (valor && typeof valor === 'object' ? (valor as Medio) : null)

/** El pie de una foto: el epígrafe y, si la foto lo tiene, de quién es. */
export const pieDeFoto = (epigrafe: string | null | undefined, credito: string | null | undefined) =>
  [epigrafe, credito && `Foto: ${credito}`].filter(Boolean).join(' · ')

/** El slug de la entrevista de un bloque, si llegó publicada (si no, llega solo su id). */
export const slugDeBloqueEntrevista = (fields: BloqueEntrevista) =>
  fields.entrevista && typeof fields.entrevista === 'object' ? fields.entrevista.slug : null

/** Los slugs de las entrevistas que la redacción puso dentro del texto, para traerlas antes de dibujarlo. */
export function entrevistasDelTexto(cuerpo: { root?: { children?: unknown[] } } | null | undefined) {
  const slugs = new Set<string>()
  const recorrer = (nodo: unknown) => {
    if (!nodo || typeof nodo !== 'object') return
    const n = nodo as { type?: string; fields?: BloqueEntrevista; children?: unknown[] }
    if (n.type === 'block' && n.fields?.blockType === 'entrevista') {
      const slug = slugDeBloqueEntrevista(n.fields)
      if (slug) slugs.add(slug)
    }
    n.children?.forEach(recorrer)
  }
  cuerpo?.root?.children?.forEach(recorrer)
  return [...slugs]
}

/**
 * Cómo se dibuja el texto de una nota: las fotos que la redacción pone en el medio o al final van del
 * ancho del texto, con su proporción y su epígrafe, las galerías con flechas (bocetos/nota-galeria) y las
 * entrevistas con el mismo reproductor que va arriba del texto (bocetos/entrevista-en-noticia.png).
 * `entrevistas` trae, por slug, las que están en el texto.
 */
export const convertidoresNota =
  (entrevistas: Map<string, TarjetaEntrevista> = new Map()): JSXConvertersFunction =>
  ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }) => {
    const m = medio(node.value)
    const imagen = aImagen(m)
    if (!m || !imagen) return null
    const pie = pieDeFoto((node.fields as { epigrafe?: string } | undefined)?.epigrafe, m.credito)
    return (
      <figure className="flex flex-col gap-2 md:gap-2.5">
        <Foto imagen={imagen} sizes="(min-width: 768px) 680px, calc(100vw - 32px)" className="h-auto w-full" />
        {pie && <figcaption className="text-xs text-meta md:text-[13px]">{pie}</figcaption>}
      </figure>
    )
  },
  blocks: {
    galeria: ({ node }: { node: { fields: BloqueGaleria } }) => {
      const fotos = node.fields.fotos.flatMap((f): FotoGaleria[] => {
        const m = medio(f.foto)
        const imagen = aImagen(m)
        return imagen ? [{ imagen, pie: pieDeFoto(f.epigrafe, m?.credito) }] : []
      })
      return fotos.length ? <GaleriaNota fotos={fotos} /> : null
    },
    entrevista: ({ node }: { node: { fields: BloqueEntrevista } }) => {
      const slug = slugDeBloqueEntrevista(node.fields)
      const e = slug ? entrevistas.get(slug) : undefined
      return e ? <EntrevistaEnNota entrevista={e} /> : null
    },
  },
})

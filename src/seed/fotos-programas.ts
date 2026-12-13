import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Payload } from 'payload'

import { slugify } from '@/base/lib/slug'

/**
 * Las placas de los programas, bajadas de visionfm.com.uy/escuchar-online (pestañas "Fin de semana" y
 * "Lunes a viernes") el 13/12/2026. Cada archivo se llama como el slug del programa en PROGRAMAS.
 * Los programas que no tienen placa ahí siguen con la imagen de ejemplo.
 */
export const CARPETA_FOTOS = fileURLToPath(new URL('./fotos-programas/', import.meta.url))

export const CREDITO_FOTO = 'Visión FM'
const CREDITO_EJEMPLO = 'Imagen de ejemplo'

const altDeFoto = (nombre: string) => `Programa ${nombre}`

/** La ruta de la placa del programa, si la hay. */
export function archivoDeFoto(nombre: string): string | undefined {
  const ruta = `${CARPETA_FOTOS}${slugify(nombre)}.webp`
  return existsSync(ruta) ? ruta : undefined
}

/**
 * El medio con la placa real del programa: el que ya se subió antes (mismo texto alternativo y crédito
 * de la radio) o uno nuevo. Sin placa, undefined.
 */
export async function fotoRealDePrograma(payload: Payload, nombre: string) {
  const ruta = archivoDeFoto(nombre)
  if (!ruta) return undefined
  const alt = altDeFoto(nombre)
  const { docs } = await payload.find({
    collection: 'medios',
    where: { alt: { equals: alt }, credito: { equals: CREDITO_FOTO } },
    limit: 1,
    depth: 0,
  })
  if (docs[0]) return docs[0].id
  const data = readFileSync(ruta)
  const medio = await payload.create({
    collection: 'medios',
    data: { alt, credito: CREDITO_FOTO },
    file: { data, mimetype: 'image/webp', name: `${slugify(alt)}.webp`, size: data.length },
  })
  return medio.id
}

/**
 * Pone la placa real en los programas cargados que la tienen, sin tocar nada más. Solo cambia la foto
 * si el programa no tiene o tiene la imagen de ejemplo: una foto subida a mano desde el panel queda.
 */
export async function cargarFotosProgramas(payload: Payload) {
  const { docs: programas } = await payload.find({
    collection: 'programas',
    pagination: false,
    depth: 1,
    select: { nombre: true, foto: true },
  })

  let puestas = 0
  let yaEstaban = 0
  const sinPlaca: string[] = []
  const conFotoPropia: string[] = []

  for (const p of programas) {
    if (!archivoDeFoto(p.nombre)) {
      sinPlaca.push(p.nombre)
      continue
    }
    const actual = typeof p.foto === 'object' && p.foto ? p.foto : undefined
    if (actual?.credito === CREDITO_FOTO && actual.alt === altDeFoto(p.nombre)) {
      yaEstaban++
      continue
    }
    if (p.foto && actual?.credito !== CREDITO_EJEMPLO) {
      conFotoPropia.push(p.nombre)
      continue
    }
    const foto = await fotoRealDePrograma(payload, p.nombre)
    await payload.update({ collection: 'programas', id: p.id, data: { foto } })
    puestas++
  }

  return { puestas, yaEstaban, sinPlaca, conFotoPropia }
}

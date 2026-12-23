/** Los textos de la lista de tipos de entrada (src/sitio/admin/cine/Tipos.tsx), aparte para probarlos. */

const DIAS: Record<string, string> = {
  lun: 'lunes',
  mar: 'martes',
  mie: 'miércoles',
  jue: 'jueves',
  vie: 'viernes',
  sab: 'sábado',
  dom: 'domingo',
}

/** "Todos los días", "Miércoles", "Sábado y domingo". Sin días marcados se vende todos, como en el módulo. */
export function textoDias(dias: unknown): string {
  const marcados = Array.isArray(dias) ? Object.keys(DIAS).filter((d) => dias.includes(d)) : []
  if (!marcados.length || marcados.length === 7) return 'Todos los días'
  const nombres = marcados.map((d) => DIAS[d])
  const texto =
    nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : nombres[0]
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export type Canales = { web?: boolean | null; mostrador?: boolean | null } | null | undefined

/** "Web y mostrador", "Solo en la web" o "Solo en el mostrador". */
export function textoSeVende(canales: Canales): string {
  const web = Boolean(canales?.web)
  const mostrador = Boolean(canales?.mostrador)
  if (web && mostrador) return 'Web y mostrador'
  if (web) return 'Solo en la web'
  if (mostrador) return 'Solo en el mostrador'
  return '—'
}

/** Lo que va en gris debajo del nombre: "Entran 2", "Pide código" o las dos cosas. */
export function notasDelTipo(tipo: {
  butacas?: number | null
  pideCodigo?: boolean | null
}): string {
  const notas: string[] = []
  if ((tipo.butacas ?? 1) > 1) notas.push(`Entran ${tipo.butacas}`)
  if (tipo.pideCodigo) notas.push('Pide código')
  return notas.join(' · ')
}

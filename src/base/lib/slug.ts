/**
 * Convierte un título en slug para URL: minúsculas, sin tildes ni ñ, palabras separadas por guion.
 * `Año nuevo en Fray Bentos` → `ano-nuevo-en-fray-bentos`
 */
export function slugify(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * El primer slug libre: el mismo si nadie lo usa; si no, con `-2`, `-3`… al final.
 * `slugLibre('rambla', ['rambla', 'rambla-2'])` → `rambla-3`
 */
export function slugLibre(slug: string, ocupados: Iterable<string>): string {
  const usados = new Set(ocupados)
  if (!usados.has(slug)) return slug
  let n = 2
  while (usados.has(`${slug}-${n}`)) n++
  return `${slug}-${n}`
}

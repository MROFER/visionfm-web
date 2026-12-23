/** Palabras que terminan en "a" pero van con "nuevo", y las que van con "nueva" sin terminar en "a". */
const MASCULINAS = new Set([
  'programa',
  'día',
  'mapa',
  'tema',
  'sistema',
  'idioma',
  'clima',
  'problema',
])
const FEMENINAS = new Set([
  'imagen',
  'foto',
  'red',
  'orden',
  'radio',
  'clave',
  'parte',
  'noche',
  'tarde',
])

/**
 * El título de una ficha nueva, mientras no tiene nombre: "Nuevo tipo de entrada", "Nueva película",
 * "Nueva función" (23/12/2026). Payload ponía "[Sin título]".
 */
export function tituloNuevo(singular: string): string {
  const texto = singular.trim()
  if (!texto) return 'Nuevo'
  const palabra = texto.split(/\s+/)[0].toLowerCase()
  const femenina =
    FEMENINAS.has(palabra) ||
    (!MASCULINAS.has(palabra) && /(a|ión|dad|tad|tud|umbre)$/.test(palabra))
  return `${femenina ? 'Nueva' : 'Nuevo'} ${texto.charAt(0).toLowerCase()}${texto.slice(1)}`
}

type Id = number | string

/**
 * El orden del bloque de Cinevisión del Inicio (23/12/2026): primero las elegidas que siguen en cartelera, en
 * su orden, y después las demás por la próxima función. Ninguna sale dos veces.
 */
export function ordenDelInicio<T extends Id>(cartelera: T[], elegidas: Id[]): T[] {
  const primeras = elegidas
    .map((id) => cartelera.find((c) => String(c) === String(id)))
    .filter((c): c is T => c !== undefined)
  return [...new Set([...primeras, ...cartelera])]
}

/**
 * Las iniciales de un nombre, para cuando no hay foto: las dos primeras palabras que empiezan con mayúscula,
 * sin lo que va entre comillas o paréntesis (el apodo de «Titi» Medina no cuenta).
 */
export const iniciales = (nombre: string) =>
  nombre
    .replace(/["“”«»(].*?["“”«»)]/g, '')
    .split(/\s+/)
    .filter((n) => /^\p{Lu}/u.test(n))
    .slice(0, 2)
    .map((n) => n[0])
    .join('')

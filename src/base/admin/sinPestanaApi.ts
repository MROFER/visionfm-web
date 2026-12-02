import type { Config } from 'payload'

/**
 * Saca la pestaña "API" del panel en todas las colecciones y fichas, también para el Owner.
 * Mostraba el JSON crudo y la dirección de la API de cada documento: no la necesita nadie del equipo.
 * La API sigue funcionando con los mismos permisos; solo deja de aparecer en el panel.
 */
export function sinPestanaApi(config: Config): Config {
  return {
    ...config,
    collections: (config.collections ?? []).map((c) => ({
      ...c,
      admin: { ...c.admin, hideAPIURL: true },
    })),
    globals: (config.globals ?? []).map((g) => ({ ...g, admin: { ...g.admin, hideAPIURL: true } })),
  }
}

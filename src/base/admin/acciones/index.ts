import type { Config, CustomComponent } from 'payload'

const A = '@/base/admin/acciones/Acciones'

function conAcciones<T extends { beforeDocumentControls?: CustomComponent[] }>(edit: T | undefined) {
  return {
    ...edit,
    SaveButton: `${A}#GuardarAlFinal`,
    SaveDraftButton: `${A}#BorradorAlFinal`,
    PublishButton: `${A}#PublicarAlFinal`,
    UnpublishButton: `${A}#Nada`,
    beforeDocumentControls: [...(edit?.beforeDocumentControls ?? []), `${A}#ZonaAlFinal`],
  }
}

/**
 * Guardar, publicar, despublicar y eliminar al final de cada pantalla del panel, en todas las colecciones
 * y fichas, también las que suman los plugins (src/base/admin/acciones/Acciones.tsx).
 */
export function accionesAlFinal(config: Config): Config {
  return {
    ...config,
    collections: (config.collections ?? []).map((c) => ({
      ...c,
      admin: { ...c.admin, components: { ...c.admin?.components, edit: conAcciones(c.admin?.components?.edit) } },
    })),
    globals: (config.globals ?? []).map((g) => ({
      ...g,
      admin: {
        ...g.admin,
        components: { ...g.admin?.components, elements: conAcciones(g.admin?.components?.elements) },
      },
    })),
  }
}

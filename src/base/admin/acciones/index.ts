import type { Config, CustomComponent } from 'payload'

const A = '@/base/admin/acciones/Acciones'

function conAcciones<
  T extends {
    beforeDocumentControls?: CustomComponent[]
    SaveDraftButton?: CustomComponent
    PublishButton?: CustomComponent
  },
>(edit: T | undefined, extra: string[] = []) {
  return {
    ...edit,
    SaveButton: `${A}#GuardarAlFinal`,
    // Una colección puede traer los suyos: las notas los tienen en su caja Publicar
    SaveDraftButton: edit?.SaveDraftButton ?? `${A}#BorradorAlFinal`,
    PublishButton: edit?.PublishButton ?? `${A}#PublicarAlFinal`,
    UnpublishButton: `${A}#Nada`,
    beforeDocumentControls: [...(edit?.beforeDocumentControls ?? []), `${A}#ZonaAlFinal`, ...extra],
  }
}

/**
 * Guardar, publicar, despublicar y eliminar al final de cada pantalla del panel, en todas las colecciones
 * y fichas, también las que suman los plugins (src/base/admin/acciones/Acciones.tsx). En las colecciones,
 * además, el título de una ficha nueva: "Nuevo tipo de entrada" en vez de "[Sin título]".
 */
export function accionesAlFinal(config: Config): Config {
  return {
    ...config,
    collections: (config.collections ?? []).map((c) => ({
      ...c,
      admin: {
        ...c.admin,
        components: {
          ...c.admin?.components,
          edit: conAcciones(c.admin?.components?.edit, [`${A}#TituloAlCrear`]),
        },
      },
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

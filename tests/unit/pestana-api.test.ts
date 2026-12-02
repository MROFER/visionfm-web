import type { Config } from 'payload'
import { describe, expect, it } from 'vitest'

import { sinPestanaApi } from '@/base/admin/sinPestanaApi'

// La pestaña "API" del panel no la ve nadie, ni el Owner
describe('pestaña API del panel', () => {
  it('se oculta en todas las colecciones y fichas sin tocar el resto del admin', () => {
    const config = sinPestanaApi({
      collections: [
        { slug: 'noticias', fields: [], admin: { useAsTitle: 'titulo' } },
        { slug: 'secciones', fields: [] },
      ],
      globals: [{ slug: 'portada', fields: [], admin: { group: 'Noticias' } }],
    } as unknown as Config)

    expect(config.collections?.map((c) => c.admin?.hideAPIURL)).toEqual([true, true])
    expect(config.collections?.[0].admin?.useAsTitle).toBe('titulo')
    expect(config.globals?.[0].admin).toEqual({ group: 'Noticias', hideAPIURL: true })
  })
})

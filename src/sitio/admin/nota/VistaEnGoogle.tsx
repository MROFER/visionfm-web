'use client'

import { useFormFields } from '@payloadcms/ui'

import { slugify } from '@/base/lib/slug'

import { dominioDelSitio, useSlugDeLaSeccion } from './usarSeccion'

const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

/** Cómo sale la nota en Google y al compartirla, con lo que el sitio usa si no se personaliza. */
export function VistaEnGoogle() {
  const datos = useFormFields(([c]) => ({
    titulo: texto(c['seo.titulo']?.value) || texto(c.titulo?.value),
    descripcion: texto(c['seo.descripcion']?.value) || texto(c.bajada?.value),
    slug: texto(c.slug?.value) || slugify(texto(c.titulo?.value)),
  }))
  const seccion = useSlugDeLaSeccion()
  return (
    <div className="field-type mp-google">
      <span className="field-label">Cómo se ve en Google y redes</span>
      <div className="mp-google__caja">
        <div className="mp-google__url">
          {dominioDelSitio()} › noticias{seccion ? ` › ${seccion}` : ''}
        </div>
        <div className="mp-google__titulo">{datos.titulo || 'El título de la nota'}</div>
        <div className="mp-google__texto">{datos.descripcion || 'La bajada de la nota.'}</div>
      </div>
      <p className="field-description">
        Usa el título, la bajada y la foto principal. Para cambiarlos solo acá, abrí «Personalizar
        para Google y redes».
      </p>
    </div>
  )
}

/** Cómo sale la entrevista en Google y al compartirla: el título armado, el resumen y la foto. */
export function VistaEnGoogleEntrevista() {
  const datos = useFormFields(([c]) => ({
    titulo: [texto(c.entrevistado?.value), texto(c.tema?.value)].filter(Boolean).join(': '),
    resumen: texto(c.resumen?.value),
  }))
  return (
    <div className="field-type mp-google">
      <span className="field-label">Cómo se ve en Google y redes</span>
      <div className="mp-google__caja">
        <div className="mp-google__url">{dominioDelSitio()} › radio › entrevistas</div>
        <div className="mp-google__titulo">{datos.titulo || 'Entrevistado: tema'}</div>
        <div className="mp-google__texto">
          {datos.resumen || 'Entrevista en Visión 96.5 FM, para escuchar de nuevo.'}
        </div>
      </div>
      <p className="field-description">
        Usa a quién entrevistaron, de qué hablaron, el resumen y la foto.
      </p>
    </div>
  )
}

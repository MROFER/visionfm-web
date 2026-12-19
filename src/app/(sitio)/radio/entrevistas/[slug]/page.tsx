import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Publicidad } from '@/sitio/componentes/globales/Publicidad'
import { EntrevistaEnFila } from '@/sitio/componentes/radio/EntrevistaEnFila'
import { EntrevistaDestacada } from '@/sitio/componentes/radio/ListaEntrevistas'
import { Transcripcion } from '@/sitio/componentes/radio/Transcripcion'
import { DatosEstructurados } from '@/sitio/componentes/ui/DatosEstructurados'
import { IconoFlecha } from '@/sitio/componentes/ui/iconos'
import { Migas } from '@/sitio/componentes/ui/Migas'
import { canales, EscucharEn } from '@/sitio/componentes/ui/Plataformas'
import { listarEntrevistas, obtenerAjustes, obtenerEntrevista } from '@/sitio/datos'
import { imagenParaCompartir, OPEN_GRAPH, urlDelSitio } from '@/sitio/lib/compartir'
import { parrafosDeTranscripcion } from '@/sitio/lib/texto'
import { entrevista as nodoEntrevista } from '@/sitio/seo/estructurados'

type Parametros = { params: Promise<{ slug: string }> }

// Con más letras que esto la transcripción arranca plegada (unos cuatro párrafos a la vista)
const LARGA = 1500

export async function generateMetadata({ params }: Parametros): Promise<Metadata> {
  const { slug } = await params
  const e = await obtenerEntrevista(slug)
  if (!e) return {}
  const titulo = `${e.entrevistado}: ${e.tema}`
  const ruta = `/radio/entrevistas/${slug}`
  return {
    title: titulo,
    description: e.resumen || `Entrevista en Visión 96.5 FM, para escuchar de nuevo.`,
    alternates: { canonical: ruta },
    openGraph: {
      ...OPEN_GRAPH,
      type: 'article',
      url: ruta,
      title: titulo,
      description: e.resumen || undefined,
      images: imagenParaCompartir(e.foto),
    },
  }
}

// La entrevista: la tarjeta con el título y el play (el reproductor es la barra de abajo), la transcripción
// (lo que leen buscadores y asistentes de IA, que no escuchan audio), más entrevistas del mismo programa
// y publicidad: arriba, a la par de la tarjeta en web, al costado y al final.
export default async function Entrevista({ params }: Parametros) {
  const { slug } = await params
  const [e, ajustes] = await Promise.all([obtenerEntrevista(slug), obtenerAjustes()])
  if (!e) notFound()
  // Más del mismo programa; si es la única, las últimas de todos
  const delPrograma = e.programa
    ? (
        await listarEntrevistas({
          pagina: 1,
          cantidad: 4,
          programa: e.programa.slug,
          excluir: e.id,
        })
      ).entrevistas
    : []
  const otras = delPrograma.length
    ? delPrograma
    : (await listarEntrevistas({ pagina: 1, cantidad: 4, excluir: e.id })).entrevistas
  const deDonde =
    delPrograma.length && e.programa
      ? {
          nombre: `Más de ${e.programa.nombre}`,
          href: `/radio/entrevistas?programa=${e.programa.slug}`,
        }
      : { nombre: 'Más entrevistas', href: '/radio/entrevistas' }
  const transcripcion = parrafosDeTranscripcion(e.transcripcion)

  return (
    <main className="overflow-x-clip pb-10 md:pb-20">
      <Migas
        pasos={[{ nombre: 'Entrevistas', ruta: '/radio/entrevistas' }, { nombre: e.entrevistado }]}
      />
      <DatosEstructurados nodos={[nodoEntrevista(urlDelSitio().origin, e)]} />
      <div className="contenedor pt-4 md:pt-8">
        <Publicidad ubicacion="radio-entrevista" aviso={ajustes.avisoPropio} />
      </div>
      <div className="contenedor pt-4 md:pt-9">
        {/* Como la película en Cinevisión (15/12/2026): en el celular «‹ Entrevistas» y en web la ruta */}
        <nav aria-label="Ruta" className="mb-4 text-[13px] text-meta md:mb-6">
          <Link href="/radio/entrevistas" className="font-bold text-meta no-underline md:hidden">
            <span aria-hidden>‹</span> Entrevistas
          </Link>
          <span className="hidden flex-wrap gap-2 md:flex">
            <Link href="/radio/entrevistas" className="text-meta">
              Entrevistas
            </Link>
            <span aria-hidden>/</span>
            <span aria-current="page">{e.entrevistado}</span>
          </span>
        </nav>
        {/* La tarjeta de la entrevista y, en web, un cuadrado de publicidad a la par, en la columna de la
            derecha (14/12/2026). El cuadrado va al pie de la tarjeta: así queda a 48 px del de abajo, lo mismo
            que separa a los otros dos (15/12/2026) */}
        <div className="mb-6 md:mb-10 lg:mb-12 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end lg:gap-16">
          <div>
            <EntrevistaDestacada entrevista={e} enPagina />
            {/* El episodio o el video de esta entrevista; si no están cargados, el canal de la radio */}
            <EscucharEn
              spotify={e.spotify ?? canales(ajustes).spotify}
              youtube={e.youtube ?? canales(ajustes).youtube}
            />
          </div>
          <div className="hidden lg:flex lg:justify-center">
            <Publicidad
              ubicacion="radio-entrevista-titulo"
              aviso={ajustes.avisoPropio}
              costado={1}
            />
          </div>
        </div>

        <div
          className={`flex flex-col gap-10 ${transcripcion.length ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16' : ''}`}
        >
          {transcripcion.length > 0 && (
            <section aria-labelledby="transcripcion" className="flex flex-col">
              <h2
                id="transcripcion"
                className="etiqueta m-0 border-b-[3px] border-tinta pb-2.5 text-xs md:text-[13px]"
              >
                Transcripción
              </h2>
              <Transcripcion larga={transcripcion.reduce((n, p) => n + p.dice.length, 0) > LARGA}>
                {transcripcion.map((p, i) => (
                  <p key={i}>
                    {p.quien && <strong className="font-bold">{p.quien}: </strong>}
                    {p.dice}
                  </p>
                ))}
              </Transcripcion>
            </section>
          )}

          <div className="flex flex-col gap-10">
            {/* En web, dos cuadrados entre el reproductor y "Más entrevistas": en la columna de la derecha
                si hay transcripción y, si no, uno al lado del otro */}
            <div
              className={`hidden lg:block [&>aside]:gap-12 ${transcripcion.length ? '' : '[&>aside]:flex-row [&>aside]:justify-center'}`}
            >
              <Publicidad
                ubicacion="radio-entrevista-costado"
                aviso={ajustes.avisoPropio}
                costado={2}
              />
            </div>
            {otras.length > 0 && (
              <aside aria-labelledby="mas-entrevistas">
                <h2
                  id="mas-entrevistas"
                  className="etiqueta m-0 border-b-[3px] border-tinta pb-2.5 text-xs md:text-[13px]"
                >
                  {deDonde.nombre}
                </h2>
                <ul className="m-0 flex list-none flex-col gap-2 p-0 pt-[18px]">
                  {otras.map((o) => (
                    <li key={o.id}>
                      <EntrevistaEnFila entrevista={o} compacta />
                    </li>
                  ))}
                </ul>
                <Link
                  href={deDonde.href}
                  className="etiqueta mt-4 inline-flex items-center gap-2 text-[11px] no-underline"
                >
                  Ver todas
                  <IconoFlecha />
                </Link>
              </aside>
            )}
          </div>
        </div>
      </div>
      <div className="contenedor pt-8 md:pt-14">
        <Publicidad ubicacion="radio-entrevista-abajo" aviso={ajustes.avisoPropio} />
      </div>
    </main>
  )
}

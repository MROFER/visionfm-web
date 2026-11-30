import type { Metadata } from 'next'
import Link from 'next/link'

import { CarruselCine } from '@/sitio/componentes/cine/CarruselCine'
import { CarteleraDias } from '@/sitio/componentes/cine/CarteleraDias'
import { Precios } from '@/sitio/componentes/cine/Precios'
import { Publicidad } from '@/sitio/componentes/globales/Publicidad'
import { DatosEstructurados } from '@/sitio/componentes/ui/DatosEstructurados'
import { Foto } from '@/sitio/componentes/ui/Foto'
import { obtenerAjustes, obtenerCartelera } from '@/sitio/datos'
import { obtenerCinevision, proximosEstrenos } from '@/sitio/datos/cinevision'
import { diasConFunciones } from '@/sitio/lib/cine'
import { urlDelSitio } from '@/sitio/lib/compartir'
import { fechaCorta, fechaNumerica, hoyEnMontevideo } from '@/sitio/lib/fecha'
import { telefonoParaLink } from '@/sitio/navegacion'
import { cine as nodoCine, migas, pelicula as nodosPelicula } from '@/sitio/seo/estructurados'

export const metadata: Metadata = {
  title: 'Cinevisión',
  description: 'La cartelera de Cinevisión, el cine de Fray Bentos: funciones, estrenos, entradas y cómo llegar.',
}

const titulo = 'm-0 font-titulos leading-none font-extrabold'

// Cinevisión (design/LEEME.md, sección 7): carrusel, cartelera por día, próximos estrenos, entradas y
// cómo llegar. La publicidad va debajo de la cartelera y, solo en web, también entre el carrusel y la
// cartelera (con su propia ubicación, para venderla aparte).
export default async function Cinevision() {
  const hoy = hoyEnMontevideo()
  const [cine, cartelera, estrenos, ajustes] = await Promise.all([
    obtenerCinevision(),
    obtenerCartelera(hoy),
    proximosEstrenos(hoy, 5),
    obtenerAjustes(),
  ])
  const fechas = cartelera.flatMap((p) => p.funciones.map((f) => f.fechaHora)).sort()
  const rango = fechas.length ? `${fechaNumerica(fechas[0])} al ${fechaNumerica(fechas.at(-1)!)}` : ''
  const direccion = cine.comoLlegar.direccion || ajustes.direccion
  const telefono = cine.comoLlegar.telefono || ajustes.telefono
  const origen = urlDelSitio().origin
  const datos = [
    nodoCine(origen, { ...cine.comoLlegar, direccion, telefono }, cine.precios),
    // Cada película con sus funciones de la semana: lo que un asistente necesita para "qué dan hoy"
    ...cartelera.flatMap((p) => nodosPelicula(origen, p, p.funciones)),
    migas(origen, [{ nombre: 'Cinevisión' }]),
  ]

  return (
    <main className="pb-8 md:pb-20">
      <DatosEstructurados nodos={datos} />
      <h1 className="sr-only">Cinevisión</h1>
      <CarruselCine diapositivas={cine.carrusel} />

      <div className="contenedor flex flex-col gap-8 pt-6 md:gap-16 md:pt-10">
        <div className="hidden md:block">
          <Publicidad ubicacion="cinevision-arriba" aviso={ajustes.avisoPropio} />
        </div>

        <section id="cartelera" aria-labelledby="titulo-cartelera" className="scroll-mt-4">
          {/* Sin línea abajo y en mayúsculas (29/11/2026). A la derecha, Compra rápida: las mayúsculas de
              CARTELERA van justo del borde de adentro de arriba al de adentro de abajo del botón, y el trazo
              queda por fuera. La letra mide de alto 0,7656 em y arranca 0,0944 em debajo de la caja. En el
              celular CARTELERA mide lo mismo que PRÓXIMOS ESTRENOS (28 px, o menos si la pantalla no alcanza) y
              el botón se calcula con ese tamaño; en web, 52 px: 40 px de alto desde 4,9 px. La fecha va chica debajo del
              botón, como introducción a los días */}
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 pb-3 md:pb-[18px]">
            <h2
              id="titulo-cartelera"
              className={`${titulo} text-[length:min(28px,(100vw-32px)/11.5)] tracking-[-0.01em] uppercase md:text-[52px]`}
            >
              Cartelera
            </h2>
            <div className="ml-auto flex flex-col items-end text-right">
              <CompraRapida />
              {rango && (
                <span className="mt-1.5 text-xs font-medium tracking-[0.01em] text-meta md:mt-2 md:text-sm">
                  Del {rango}
                </span>
              )}
            </div>
          </div>
          {cartelera.length ? (
            <CarteleraDias
              dias={diasConFunciones(fechas)}
              peliculas={cartelera.map((p) => ({
                id: p.id,
                slug: p.slug,
                titulo: p.titulo,
                genero: p.genero,
                afiche: p.afiche,
                dias: diasConFunciones(p.funciones.map((f) => f.fechaHora)),
              }))}
            />
          ) : (
            <p className="text-texto-2">La cartelera de esta semana todavía no está cargada.</p>
          )}
        </section>

        <Publicidad ubicacion="cinevision" aviso={ajustes.avisoPropio} />

        {estrenos.length > 0 && (
          <section id="estrenos" aria-labelledby="titulo-estrenos" className="scroll-mt-4">
            {/* En mayúsculas, sin línea y al tamaño de CARTELERA (29/11/2026). Siempre en un renglón: en el
                celular, 28 px o menos si la pantalla no alcanza (la frase mide 11,27 em de ancho), y centrado */}
            <h2
              id="titulo-estrenos"
              className={`${titulo} mb-4 text-[length:min(28px,calc((100vw-32px)/11.5))] tracking-[-0.01em] whitespace-nowrap uppercase max-md:text-center md:mb-6 md:text-[52px]`}
            >
              Próximos estrenos
            </h2>
            <ul className="-mx-4 m-0 flex list-none gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:gap-6 lg:grid-cols-5 md:overflow-visible md:px-0">
              {estrenos.map((p) => (
                <li key={p.id} className="w-[130px] shrink-0 md:w-auto">
                  <Link href={`/cinevision/${p.slug}`} className="group flex flex-col gap-1.5 no-underline md:gap-2">
                    <div className="relative overflow-hidden">
                      <Foto
                        imagen={p.afiche}
                        sizes="(min-width: 768px) 230px, 130px"
                        className="aspect-[2/3] w-full"
                        textoSinFoto="Afiche"
                      />
                      {/* En web, el mismo hover que la cartelera (7/11/2026). La fecha va en una cinta en la esquina
                          en todos los tamaños (8/11/2026). Solo para la vista: los lectores de pantalla leen el título
                          y la fecha de abajo */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 hidden flex-col items-center justify-center gap-1 bg-tinta/70 p-4 text-center text-blanco opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 lg:flex"
                      >
                        <span className="font-titulos text-2xl leading-[1.15] font-bold uppercase">{p.titulo}</span>
                        {p.genero && <span className="text-lg">{p.genero}</span>}
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute top-[26px] -right-[34px] w-[150px] rotate-45 bg-acento py-1 text-center text-[10px] font-extrabold tracking-[0.06em] text-blanco uppercase shadow-[0_2px_6px_rgba(0,0,0,0.35)] lg:top-10 lg:-right-12 lg:w-[220px] lg:py-1.5 lg:text-sm lg:tracking-[0.08em]"
                      >
                        Estreno {fechaCorta(p.fechaEstreno)}
                      </span>
                    </div>
                    <span className="text-center font-titulos text-base font-bold group-hover:text-acento md:sr-only">
                      {p.titulo}
                    </span>
                    <span className="sr-only">
                      Estreno: {fechaNumerica(p.fechaEstreno)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid gap-8 md:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] md:gap-10">
          <section
            id="entradas"
            aria-labelledby="titulo-entradas"
            className="flex scroll-mt-4 flex-col gap-3 md:gap-3.5 md:border-t-[3px] md:border-tinta md:pt-3.5"
          >
            <h2
              id="titulo-entradas"
              className={`${titulo} border-b-[3px] border-tinta pb-2 text-[26px] md:border-0 md:pb-0 md:text-3xl`}
            >
              Entradas <span className="md:hidden">y cómo llegar</span>
              <span className="hidden md:inline">y precios</span>
            </h2>
            <Precios datos={cine} />
          </section>

          <section
            id="como-llegar"
            aria-labelledby="titulo-como-llegar"
            className="-mt-5 flex scroll-mt-4 flex-col gap-3 md:mt-0 md:gap-3.5 md:border-t-[3px] md:border-tinta md:pt-3.5"
          >
            <h2 id="titulo-como-llegar" className={`${titulo} sr-only md:not-sr-only md:text-3xl`}>
              Cómo llegar
            </h2>
            <Mapa imagen={cine.comoLlegar.mapa} link={cine.comoLlegar.mapaLink} direccion={direccion} />
            {(direccion || telefono) && (
              <p className="m-0 text-[15px]">
                {direccion}
                {direccion && telefono && <span className="hidden md:inline"> · </span>}
                {telefono && (
                  <a href={`tel:${telefonoParaLink(telefono)}`} className="hidden font-bold md:inline">
                    {telefono}
                  </a>
                )}
              </p>
            )}
            {telefono && (
              <a
                href={`tel:${telefonoParaLink(telefono)}`}
                className="etiqueta flex min-h-12 items-center justify-center border-2 border-tinta no-underline md:hidden"
              >
                Llamar al {telefono}
              </a>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

function Mapa({ imagen, link, direccion }: { imagen: Parameters<typeof Foto>[0]['imagen']; link: string; direccion: string }) {
  const foto = (
    <Foto
      imagen={imagen}
      sizes="(min-width: 768px) 600px, 100vw"
      className="h-40 w-full md:h-[200px]"
      textoSinFoto="Mapa"
    />
  )
  if (!imagen && !link) return null
  return link ? (
    <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Ver ${direccion || 'el cine'} en el mapa`} className="block">
      {foto}
    </a>
  ) : (
    foto
  )
}

/**
 * Compra rápida, a la derecha de CARTELERA: borde de 2 px en tinta y el "+" en un bloque de acento con
 * el costado izquierdo cortado en diagonal. Mide 25 px de alto en el celular (con 28 px de título) y 44 en web, así el borde
 * de adentro coincide con las mayúsculas del título; la zona que se puede tocar es más alta que el dibujo.
 * Por ahora baja a Entradas y cómo llegar: las entradas se compran en la boletería.
 */
function CompraRapida() {
  return (
    <a
      href="#entradas"
      className="relative mt-[calc(min(28px,(100vw-32px)/11.5)*0.0944-2px)] flex h-[calc(min(28px,(100vw-32px)/11.5)*0.7656+4px)] items-stretch border-2 border-tinta bg-blanco text-tinta no-underline before:absolute before:-inset-y-2 before:inset-x-0 hover:text-acento md:mt-[3px] md:h-11"
    >
      <span className="flex items-center pr-[7px] pl-[9px] text-[10.5px] font-extrabold tracking-[0.06em] whitespace-nowrap uppercase md:pr-3.5 md:pl-4 md:text-[13px] md:tracking-[0.08em]">
        Compra rápida
      </span>
      <span
        aria-hidden
        className="-ml-2 flex w-[30px] items-center justify-center bg-acento text-[17px] leading-none text-blanco [clip-path:polygon(9px_0,100%_0,100%_100%,0_100%)] md:w-11 md:text-2xl md:[clip-path:polygon(12px_0,100%_0,100%_100%,0_100%)]"
      >
        <span className="ml-1.5 md:ml-2">+</span>
      </span>
    </a>
  )
}

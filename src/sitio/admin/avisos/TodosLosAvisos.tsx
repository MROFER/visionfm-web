import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import Link from 'next/link'

import { avisosDeLaPagina } from '@/sitio/admin/panel/Acciones'
import { type Aviso, haceCuanto } from '@/sitio/admin/panel/avisos'
import { Icono } from '@/sitio/admin/panel/Iconos'
import { SLUG_HISTORIAL_AVISOS } from '@/sitio/collections/HistorialAvisos'

const ANTERIORES = 50

type Fila = Pick<Aviso, 'clave' | 'area' | 'antes' | 'destacado' | 'despues' | 'etiqueta' | 'href'> & {
  cuando: string
  nuevo?: boolean
}

function Lista({ filas }: { filas: Fila[] }) {
  return (
    <ul className="mp-avisos">
      {filas.map((a) => (
        <li key={a.clave}>
          <Link href={a.href} className={`mp-aviso${a.nuevo ? ' es-nuevo' : ''}`}>
            <span className="mp-redondo mp-redondo-chico" aria-hidden="true">
              <Icono nombre={a.area} />
            </span>
            <span className="mp-aviso-cuerpo">
              <span className="mp-aviso-txt">
                {a.antes} {a.destacado && <b>{a.destacado}</b>} {a.despues}
              </span>
              <small>
                {a.nuevo && <span className="mp-punto" aria-label="Nuevo" />}
                {a.etiqueta} · {a.cuando}
              </small>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/**
 * Todos los avisos (al pie de la campana, "Ver todos los avisos"): los pendientes, también los ya vistos, y
 * debajo los que se resolvieron, guardados en el historial. Arriba, un link chico a qué avisos llegan por
 * correo, que está en Mi cuenta.
 */
export async function TodosLosAvisos({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  const { payload, user, i18n } = req
  const admin = payload.config.routes.admin

  let contenido = null
  if (user && user.collection === 'usuarios') {
    const { avisos } = await avisosDeLaPagina(payload, user, admin)
    const desde = user.avisosVistos ? new Date(user.avisosVistos).getTime() : 0
    const pendientes = new Set(avisos.map((a) => a.clave))
    const historial = await payload.find({
      collection: SLUG_HISTORIAL_AVISOS,
      where: { and: [{ usuario: { equals: user.id } }, { resuelto: { exists: true } }] },
      sort: '-resuelto',
      limit: ANTERIORES,
      depth: 0,
    })
    const anteriores = historial.docs.filter((d) => !pendientes.has(d.clave))

    contenido = (
      <>
        <p className="mp-todos-correo">
          <Link href={`${admin}/account#field-avisosEmail`} className="mp-link">
            Elegir qué avisos te llegan por correo
          </Link>
        </p>
        <section className="mp-todos-bloque" aria-labelledby="mp-todos-pendientes">
          <h2 id="mp-todos-pendientes">Pendientes</h2>
          {avisos.length === 0 ? (
            <p className="mp-pop-vacio">No hay nada pendiente.</p>
          ) : (
            <Lista
              filas={avisos.map((a) => ({
                ...a,
                cuando: haceCuanto(a.fecha),
                nuevo: new Date(a.fecha).getTime() > desde,
              }))}
            />
          )}
        </section>
        <section className="mp-todos-bloque" aria-labelledby="mp-todos-anteriores">
          <h2 id="mp-todos-anteriores">Ya resueltos</h2>
          {anteriores.length === 0 ? (
            <p className="mp-pop-vacio">Todavía no hay avisos resueltos.</p>
          ) : (
            <Lista
              filas={anteriores.map((d) => ({
                clave: String(d.id),
                area: d.area,
                antes: d.antes,
                destacado: d.destacado ?? undefined,
                despues: d.despues ?? undefined,
                etiqueta: d.etiqueta,
                href: d.href,
                cuando: `resuelto ${haceCuanto(String(d.resuelto))}`,
              }))}
            />
          )}
        </section>
      </>
    )
  }

  return (
    <DefaultTemplate
      i18n={i18n}
      locale={locale}
      params={params}
      payload={payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={user ?? undefined}
      viewActions={payload.config.admin?.components?.actions}
      visibleEntities={visibleEntities}
    >
      <div className="mp-todos gutter gutter--left gutter--right">
        <header className="list-header">
          <div className="list-header__content">
            <div className="list-header__title-and-actions">
              <h1 className="list-header__title">Todos los avisos</h1>
            </div>
          </div>
        </header>
        {contenido}
      </div>
    </DefaultTemplate>
  )
}

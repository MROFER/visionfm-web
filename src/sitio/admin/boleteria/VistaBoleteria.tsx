import { Boleteria } from '@mrofer/entradas-cine/servidor'
import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'

/**
 * La Boletería (/admin/boleteria): la venta en el mostrador del módulo de entradas, con el encabezado y
 * el menú del panel. Abre la próxima función que se puede vender; `?funcion=` abre otra. Quien no puede
 * vender ve un aviso, y el menú ni siquiera la muestra (src/sitio/admin/panel/areas.ts).
 */
export async function VistaBoleteria({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  const { payload, user, i18n } = req
  const funcion = typeof searchParams?.funcion === 'string' ? searchParams.funcion : null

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
      <div className="mp-boleteria gutter gutter--left gutter--right">
        <header className="list-header">
          <div className="list-header__content">
            <div className="list-header__title-and-actions">
              <h1 className="list-header__title">Boletería</h1>
            </div>
          </div>
        </header>
        <Boleteria req={req} funcion={funcion} />
      </div>
    </DefaultTemplate>
  )
}

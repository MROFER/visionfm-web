import { cobroSimulado, entradasCine } from '@mrofer/entradas-cine'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { es } from '@payloadcms/translations/languages/es'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { tareaSincronizarAccess } from './base/acceso/sincronizar'
import { accionesAlFinal } from './base/admin/acciones'
import { sinPestanaApi } from './base/admin/sinPestanaApi'
import { almacenamientoR2 } from './base/almacenamiento'
import { conRevalidacion } from './base/cache'
import { LIMITE_GLOBAL } from './base/lib/limiteSubida'
import { tienePermiso, type UsuarioConPermisos } from './base/permisos'
import { Archivos } from './base/collections/Archivos'
import { Medios } from './base/collections/Medios'
import { Paginas } from './base/collections/Paginas'
import { Redirecciones } from './base/collections/Redirecciones'
import { Usuarios } from './base/collections/Usuarios'
import { conRegistroDeActividad, RegistroActividad } from './base/registro'
import { tiposEnElPanel } from './sitio/admin/cine/tiposEnElPanel'
import { Anuncios } from './sitio/collections/Anuncios'
import { AnunciosClicsHora } from './sitio/collections/AnunciosClicsHora'
import { AnunciosMetricas } from './sitio/collections/AnunciosMetricas'
import { Entrevistas } from './sitio/collections/Entrevistas'
import { Equipo } from './sitio/collections/Equipo'
import { ExcepcionesGrilla } from './sitio/collections/ExcepcionesGrilla'
import { Funciones } from './sitio/collections/Funciones'
import { Mensajes } from './sitio/collections/Mensajes'
import { HistorialAvisos } from './sitio/collections/HistorialAvisos'
import { ConversacionNotas } from './sitio/collections/ConversacionNotas'
import { Noticias } from './sitio/collections/Noticias'
import { FORMATOS, Peliculas } from './sitio/collections/Peliculas'
import { Programas } from './sitio/collections/Programas'
import { Secciones } from './sitio/collections/Secciones'
import { mapaDeCache } from './sitio/cache/mapa'
import { tareasPublicidad } from './sitio/publicidad/tareas'
import { tareaTranscribirEntrevista } from './sitio/transcripcion/tarea'
import { Ajustes } from './sitio/globals/Ajustes'
import { Cinevision } from './sitio/globals/Cinevision'
import { Institucional } from './sitio/globals/Institucional'
import { Portada } from './sitio/globals/Portada'
import { PortadaCinevision } from './sitio/globals/PortadaCinevision'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  admin: {
    user: Usuarios.slug,
    // Sin Gravatar: no mandamos los emails del equipo (ni su hash) a un servicio externo
    avatar: 'default',
    // Las fechas de las listas y fichas como se dicen acá: "9 de diciembre 2026, 19:30"
    dateFormat: "d 'de' MMMM yyyy, HH:mm",
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Visión FM 96.5',
      // El mismo favicon que el sitio
      icons: [
        { rel: 'icon', url: '/favicon.ico', sizes: 'any' },
        { rel: 'apple-touch-icon', url: '/marca/icono-circular-180.png' },
      ],
    },
    components: {
      // Menú del panel nuevo: tira de íconos por área (src/sitio/admin/panel)
      Nav: '@/sitio/admin/panel/Menu#Menu',
      // Arriba a la derecha: campana de avisos y perfil (reemplazan el círculo de cuenta de Payload)
      actions: ['@/sitio/admin/panel/Acciones#Acciones'],
      // Inicio del panel: "Panel de control" del boceto (src/sitio/admin/inicio)
      views: {
        dashboard: { Component: '@/sitio/admin/inicio/Inicio#Inicio' },
        // Todos los avisos de la campana, también los vistos y los resueltos (src/sitio/admin/avisos)
        avisos: {
          Component: '@/sitio/admin/avisos/TodosLosAvisos#TodosLosAvisos',
          path: '/avisos',
        },
        // La venta en el mostrador, del módulo de entradas (src/sitio/admin/boleteria)
        boleteria: {
          Component: '@/sitio/admin/boleteria/VistaBoleteria#VistaBoleteria',
          path: '/boleteria',
        },
      },
      graphics: {
        Logo: '@/sitio/admin/Marca#Logo',
        Icon: '@/sitio/admin/Marca#Icono',
      },
    },
  },
  // La API de Payload vive en /cms-api, detrás de Cloudflare Access igual que /admin.
  // /api queda para las rutas públicas propias del sitio (docs/02-trd.md, sección 4).
  routes: {
    admin: '/admin',
    api: '/cms-api',
  },
  // Tope para cualquier subida; cada colección aplica su propio máximo por tipo
  upload: {
    limits: { fileSize: LIMITE_GLOBAL },
    responseOnLimit: 'El archivo supera el máximo de 90 MB.',
  },
  graphQL: {
    disable: true,
  },
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: 'es',
    // Textos de Payload que en el panel quedaban raros: "verdadero/falso" en las tablas, "<Sin Crédito>"
    // en las celdas vacías, mayúsculas de más y "1 seleccionados"
    translations: {
      es: {
        general: {
          true: 'Sí',
          false: 'No',
          noLabel: '—',
          noResultsDescription: 'Todavía no hay ninguno, o ninguno coincide con los filtros.',
          selectedCount: 'Seleccionados: {{count}}',
        },
        fields: { collapseAll: 'Contraer todo', showAll: 'Mostrar todo' },
        authentication: { forceUnlock: 'Forzar desbloqueo' },
        upload: { previewSizes: 'Tamaños de vista previa' },
      },
    },
  },
  collections: [
    Noticias,
    Secciones,
    // En Radio, en este orden: la grilla fija, sus cambios puntuales y las entrevistas (21/12/2026)
    Programas,
    ExcepcionesGrilla,
    Entrevistas,
    Peliculas,
    Funciones,
    Anuncios,
    AnunciosMetricas,
    AnunciosClicsHora,
    Mensajes,
    Paginas,
    Equipo,
    Medios,
    Archivos,
    Usuarios,
    Redirecciones,
    RegistroActividad,
    HistorialAvisos,
    ConversacionNotas,
  ],
  globals: [Portada, Cinevision, PortadaCinevision, Institucional, Ajustes],
  // Sin la línea gris de la izquierda: el texto arranca donde arranca el de los demás campos
  editor: lexicalEditor({
    admin: {
      hideGutter: true,
      placeholder: 'Empezá a escribir, o escribí "/" para ver las opciones…',
    },
  }),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Nunca `push` fuera de desarrollo: producción aplica las migraciones versionadas al arrancar
    push: false,
    prodMigrations: migrations,
  }),
  // Sin SMTP configurado (desarrollo y tests), los emails se escriben en el log
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || 'no-responder@visionfm.uy',
        defaultFromName: 'Visión FM 96.5',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  // Cola de tareas: publicaciones programadas, aviso de vencimientos y reporte mensual.
  // Corre dentro del mismo proceso, cada minuto, solo en producción (en desarrollo y tests
  // las tareas se disparan a mano).
  jobs: {
    tasks: [tareaSincronizarAccess, ...tareasPublicidad, tareaTranscribirEntrevista],
    autoRun: [{ cron: '* * * * *', queue: 'default' }],
    shouldAutoRun: () => process.env.NODE_ENV === 'production',
    access: {
      queue: ({ req }) =>
        tienePermiso(req.user as unknown as UsuarioConPermisos, 'sistema', 'editarTodo'),
      run: ({ req }) =>
        tienePermiso(req.user as unknown as UsuarioConPermisos, 'sistema', 'editarTodo'),
      cancel: ({ req }) =>
        tienePermiso(req.user as unknown as UsuarioConPermisos, 'sistema', 'editarTodo'),
    },
  },
  plugins: [
    ...almacenamientoR2(),
    // Módulo de entradas de Cinevisión (docs/11-modulo-entradas.md): se instala apagado
    entradasCine({
      puede: (usuario, area, accion) =>
        tienePermiso(usuario as unknown as UsuarioConPermisos, area, accion),
      funciones: {
        slug: 'funciones',
        campoFormato: 'formato',
        campoInicio: 'fechaHora',
        titulo: (f) => String((f.pelicula as { titulo?: string } | null)?.titulo ?? 'Función'),
        vendible: (f) => !f.borrador,
        // La boletería vende con la película empezada hasta que termina
        duracion: (f) => (f.pelicula as { duracion?: number } | null)?.duracion,
      },
      formatos: FORMATOS,
      grupo: 'Cinevisión',
      // Por ahora solo el cobro de prueba (ENTRADAS_COBRO=simulado). Mercado Pago llega en el PR 7
      cobro:
        process.env.ENTRADAS_COBRO === 'simulado' && process.env.PAYLOAD_SECRET
          ? cobroSimulado({
              secreto: process.env.PAYLOAD_SECRET,
              pagina: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/api/entradas/simulado`,
            })
          : null,
      // Lo que abre el QR de cada entrada con la cámara del teléfono: la página de la entrada en el sitio
      enlaceEntrada: (codigo) =>
        `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/cinevision/entrada/${codigo}`,
      // Hay un solo cine: el panel no muestra Cines y toda sala va a este
      cineUnico: 'Cinevisión',
    }),
    // Tipos de entrada del módulo, con la lista y la ficha del panel (src/sitio/admin/cine/tiposEnElPanel.ts)
    tiposEnElPanel,
    // Últimos, así alcanzan también a lo que suman los plugins: la caché, el registro de actividad
    // y la pestaña API, que no la ve nadie (src/base/admin/sinPestanaApi.ts). Guardar y los demás botones
    // van al final de cada pantalla (src/base/admin/acciones)
    (config) => conRevalidacion(config, mapaDeCache),
    conRegistroDeActividad,
    sinPestanaApi,
    accionesAlFinal,
  ],
  sharp,
  telemetry: false,
})

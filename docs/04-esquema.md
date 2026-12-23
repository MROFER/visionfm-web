# Esquema del backend · Visión FM 96.5

Colecciones y fichas globales de Payload sobre PostgreSQL. Payload genera las tablas y las migraciones a partir de esta configuración; los nombres de campo son los que irán en el código.

**Convenciones**
- Todas las colecciones tienen `id`, `createdAt` y `updatedAt` (los agrega Payload).
- `slug`: se genera del título, único, solo `a-z 0-9 -` (tildes y ñ se normalizan), editable.
- Fechas en UTC en la base; el panel y el sitio muestran hora de `America/Montevideo`.
- `*` = obligatorio. `✎` = con borradores y versiones.
- Imágenes y archivos: relación a `medios` o `archivos`, guardados en Cloudflare R2.

**Permisos:** roles editables con permisos por área y acción, más ajustes por usuario y delegación. El modelo completo está en `07-permisos-y-publicidad.md`; donde abajo dice "Acceso", se refiere a los roles de fábrica.

---

## usuarios (auth)

| Campo | Tipo | Notas |
|---|---|---|
| `nombre`* | texto | |
| `email`* | email | único, login |
| `rol`* | select (etapa 1) · relación → `roles` (etapa 2) | Owner, Administrador, Manager, Editor, Periodista, Colaborador, Cinevisión, Comercial, Boletería, Puerta; en la etapa 2, también uno creado |
| `ajusteNoticiasPublicar` + `motivoAjuste` | select + texto | etapa 1: suma o quita Noticias → Publicar sobre el rol (según rol · permitir · quitar), con motivo obligatorio. En la etapa 2 pasa a `ajustesPermisos` (JSON, área × acción) |
| `seccionesPermitidas` | relación múltiple → `secciones` | vacío = todas |
| `activo`* | checkbox | desactivar cierra sesiones y quita el acceso en Cloudflare Access |
| `esOwner` | checkbox | solo uno; no editable desde el panel salvo por transferencia |
| `equipo` | relación → `equipo` | para firmar notas con la ficha pública |
| `recibeAvisosRevision` | checkbox | solo para quien tiene Noticias → Aprobar; recibe avisos de notas para revisar |
| `avisosEmail` | select | al-instante · resumen-por-hora · nunca (por defecto, al instante) |

Acceso: Owner y Administrador (Sistema) invitan, editan y desactivan usuarios; Owner, Administrador, Manager y Editor pueden dar o quitar Noticias → Publicar a periodistas y colaboradores. Los usuarios no se borran, se desactivan, para que el registro conserve el autor. Cada usuario edita su nombre y contraseña. Bloqueo tras 5 intentos fallidos por 10 min.

## roles

| Campo | Tipo | Notas |
|---|---|---|
| `nombre`* | texto | único |
| `permisos`* | JSON | por área (radio, noticias, cinevision, institucional, publicidad, sistema) y acción (ver, crear, editarPropio, editarTodo, publicar, aprobar, borrar) |
| `deFabrica` | checkbox | los de fábrica se pueden editar pero no borrar |

En la etapa 1 los 8 roles de fábrica están fijos en código y esta colección solo se lee; en la etapa 2 se editan desde la grilla del panel.

## registroActividad

Solo lectura para todos, incluido el Owner. Lo escribe un hook global `afterChange` / `afterDelete` en todas las colecciones y fichas, más los eventos de login. Registra crear, editar, cambios de estado editorial, publicar, despublicar, borrar, restaurar versión, altas, bajas, cambios de permisos, ingresos e intentos fallidos. Se conserva 2 años y después se archiva en R2.

| Campo | Tipo |
|---|---|
| `quien`* | relación → `usuarios` |
| `accion`* | texto |
| `objetivo` | texto (colección, id y título) |
| `campos` | texto múltiple (campos cambiados) |
| `antes` / `despues` | JSON (solo campos cambiados) |
| `ip` / `dispositivo` | texto |
| `fecha`* | fecha y hora |

Índices: `(quien, fecha)`, `(objetivo, fecha)`, `fecha`.

## historialAvisos

Los avisos de la campana del panel, para la página "Todos los avisos". Los avisos se calculan con lo pendiente en el momento; esta colección guarda cada uno la primera vez que le aparece a un usuario y anota cuándo dejó de estar pendiente. Cada uno lee solo los suyos y lo escribe solo el servidor. No va al registro de actividad.

| Campo | Tipo | Notas |
|---|---|---|
| `usuario`* | relación → `usuarios` | |
| `clave`* | texto | qué es: `nota-12`, `anuncio-4`, `mensaje-3` |
| `area`* | opción | noticias, publi, mensajes |
| `antes`* / `destacado` / `despues` | texto | el texto del aviso tal como se vio |
| `etiqueta`* / `href`* | texto | |
| `fecha`* | fecha y hora | desde cuándo está pendiente |
| `resuelto` | fecha y hora | vacío mientras sigue pendiente |

## medios (upload)

| Campo | Tipo | Notas |
|---|---|---|
| archivo* | imagen | JPG, PNG, WebP, AVIF; máx. 15 MB; el original se guarda en WebP con 2560 px de ancho como máximo; se generan tamaños 320, 640, 960, 1280, 1920 en WebP y AVIF |
| `alt`* | texto | texto alternativo, máx. 160 caracteres |
| `credito` | texto | fotógrafo o fuente |

Acceso: lectura pública; crea cualquier usuario con Crear en alguna área; borra quien tiene Borrar en Noticias o Sistema.

## archivos (upload)

Audios de entrevistas, adjuntos y PDF. Separado de `medios` para no generar tamaños de imagen.

| Campo | Tipo | Notas |
|---|---|---|
| archivo* | archivo | MP3, M4A, PDF, DOC/DOCX, MP4, y JPG/PNG/WebP para las fotos que llegan por los formularios; máx. según uso |
| `privado` | checkbox | adjuntos de formularios: no públicos, se descargan con URL firmada |

## secciones

| Campo | Tipo | Notas |
|---|---|---|
| `nombre`* | texto | Locales, Nacionales, Policiales, Deportes, Cultura, Opinión |
| `slug`* | slug | único; reservado contra slugs de notas |
| `descripcion` | textarea | meta description de la sección |
| `orden`* | número | orden en la tira y el menú |

Acceso: área Noticias (Editar todo).

## noticias ✎

| Campo | Tipo | Notas |
|---|---|---|
| `titulo`* | texto | máx. 120 |
| `slug`* | slug | único dentro de la sección |
| `bajada`* | textarea | 80–280 caracteres |
| `cuerpo`* | rich text (Lexical) | párrafos, subtítulos H2/H3, citas, listas, links, imágenes, embeds de YouTube |
| `foto`* | relación → `medios` | |
| `epigrafe` | texto | |
| `seccion`* | relación → `secciones` | la principal: se ve en Todas y va en la dirección de la nota |
| `otrasSecciones` | relación múltiple → `secciones` | hasta 2 más, sin la principal; al filtrar por una de ellas la nota sale ahí con ese nombre. La destacada de cada sección es la última publicada con esa sección como principal |
| `autor`* | relación → `usuarios` | por defecto, quien crea |
| `fechaPublicacion`* | fecha y hora | por defecto, al publicar; si es futura, la nota se programa |
| `fechaActualizacion` | fecha y hora | se completa al corregir una nota publicada; se muestra "Actualizado …" |
| `estadoEditorial`* | select | borrador · en-revision · devuelta · aprobada · publicada (ver flujo P2) |
| `comentarioEditor` | textarea | motivo al devolver una nota; visible para el autor |
| `aprobadoPor` | relación → `usuarios` | se completa al aprobar |
| `publicadoPor` | relación → `usuarios` | se completa al publicar |
| `seo` | grupo | `titulo`, `descripcion`, `imagen` (opcionales; caen a título, bajada y foto) |

Índices: `(seccion, fechaPublicacion desc)`, `estadoEditorial`, `slug`, búsqueda de texto completo en español con `unaccent` sobre `titulo + bajada + cuerpo`.
Acceso: área Noticias, limitada a `seccionesPermitidas` según la sección principal (las otras secciones se pueden sumar libremente). Con Crear y Editar lo propio se cargan y editan las propias; con Publicar se publica o programa, si no, se envía a revisión; con Aprobar se aprueba o devuelve; con Editar todo se editan las de otros.
Regla en el servidor (hook `beforeChange`): un periodista sin permiso no puede guardar `_status: published` ni `estadoEditorial: publicada|aprobada`; si edita una nota publicada, su cambio queda como borrador pendiente y la versión publicada sigue en línea hasta que un editor apruebe.
Avisos: dentro del panel, el inicio y el menú muestran contadores calculados en vivo (notas `en-revision` para editores, `devuelta` para el autor, mensajes `nuevo`); no hace falta una tabla de notificaciones. Por email, según `avisosEmail` de cada usuario: al pasar a `en-revision` → editores con `recibeAvisosRevision`; al pasar a `devuelta` o `publicada` → el autor.
Hooks: al publicar o cambiar → revalidar nota, sección, `/noticias`, `/`, RSS y purgar Cloudflare. Si cambia sección o slug → crear redirección 301.

## entrevistas ✎

| Campo | Tipo | Notas |
|---|---|---|
| `entrevistado`* | texto | |
| `tema`* | texto | |
| `slug`* | slug | |
| `programa`* | relación → `programas` | |
| `fecha`* | fecha | |
| `publicadaEn` | fecha y hora | se completa sola la primera vez que se publica; su hora es la del archivo de Entrevistas |
| `audio`* | relación → `archivos` | MP3/M4A, máx. 90 MB (límite de subida de Cloudflare: 100 MB) |
| `duracion` | número (segundos) | se calcula del archivo |
| `foto` | relación → `medios` | |
| `resumen` | textarea | para SEO y buscador |
| `spotify` | texto (https) | el episodio en Spotify; vacío, el botón «Escuchar en Spotify» lleva al canal de la radio (Ajustes → Redes) |
| `youtube` | texto (https) | el video en YouTube; vacío, «Ver en YouTube» lleva al canal |
| `titulo` | texto | se arma solo: «entrevistado: tema» |
| `destacada` | checkbox | se elige con la estrella de la lista; una sola a la vez. Ninguna = automática (la última que salió al aire) |

Índices: `fecha desc`, `programa`, búsqueda de texto sobre `entrevistado + tema + resumen`.
Acceso: área Radio (Periodista y Editor pueden crear).

## programas

| Campo | Tipo | Notas |
|---|---|---|
| `nombre`* | texto | |
| `slug`* | slug | |
| `descripcion` | textarea | |
| `conductores` | relación múltiple → `equipo` | |
| `foto` | relación → `medios` | |
| `logo` | relación → `medios` | cuadrado; va chico y redondo junto al nombre en el reproductor de entrevistas de web (sin logo, la foto) |
| `horarios`* | array | cada fila: `dias`* (multiselect lun–dom), `inicio`* (HH:MM), `fin`* (HH:MM) |
| `activo` | checkbox | por defecto sí |

Validación: el panel avisa si dos programas activos se superponen en día y horario. Un horario que cruza la medianoche se carga como dos filas.
Acceso: área Radio.
API pública: `GET /api/grilla` devuelve la grilla semanal compacta (pocos KB) para calcular "Al aire" y "A continuación" en el navegador; se cachea en Cloudflare y se purga al guardar.

## excepcionesGrilla

Partidos, feriados o coberturas especiales que reemplazan la grilla habitual.

| Campo | Tipo | Notas |
|---|---|---|
| `fecha`* | fecha | |
| `inicio`* / `fin`* | hora | |
| `programa` | relación → `programas` | o bien `titulo` |
| `titulo` | texto | ej. "Fútbol: Laureles vs. Anglo" |
| `conduccion` | texto | |

Acceso: área Radio. `/api/grilla` incluye las excepciones de los próximos 7 días y el cálculo de "Al aire" las aplica antes que la grilla.

## equipo

| Campo | Tipo | Notas |
|---|---|---|
| `nombre`* | texto | |
| `rol`* | texto | ej. "Producción y conducción" |
| `grupo`* | select | direccion · produccion-general · conduccion · columnistas · tecnico |
| `foto` | relación → `medios` | |
| `bio` | textarea | lo que se lee en su ficha de Equipo |
| `frase` | textarea | una frase suya, al final de la ficha |
| `frecuencia` | select | solo columnistas: semanal · mensual |
| `dia` | select | solo columnistas semanales: lunes … domingo |
| `redes` | array | `red` (select), `url` |
| `orden`* | número | orden dentro del grupo |

Acceso: área Radio. Cada persona se carga una vez, en su área principal. Los programas que conduce salen del campo `conductores` de cada programa activo: si alguien de otra área también conduce, su tarjeta en Equipo suma «Conducción» (17/12/2026).

## peliculas ✎

| Campo | Tipo | Notas |
|---|---|---|
| `titulo`* | texto | |
| `slug`* | slug | |
| `tituloOriginal` | texto | |
| `anio` | número | |
| `genero`* | texto | |
| `duracion`* | número (minutos) | |
| `calificacion`* | select | ATP · +7 · +13 · +16 · +18 |
| `idiomas`* | multiselect | subtitulada · doblada |
| `formatos`* | multiselect | 2D · 3D |
| `sinopsis`* | textarea | la versión corta sale de los primeros 280 caracteres |
| `afiche`* | relación → `medios` | proporción 2:3 |
| `trailer` | URL | YouTube; se guarda el ID |
| `creditos` | grupo | `direccion`, `reparto`, `guion`, `pais`, `idiomaOriginal`, `distribuidora` |
| ~~`esEstreno`~~ | — | se quitó el 22/12/2026: la etiqueta "Estreno" va sola la primera semana desde `fechaEstreno` (`src/sitio/cinevision/estreno.ts`) |
| `fechaEstreno` | fecha | "En cartelera desde", obligatoria: el día que empieza en Cinevisión. Viene con la fecha de hoy y se cambia si ya estaba en el cine. Si es futura, la película está "Próximamente" y va a "Próximos estrenos" |
| `etiquetaEstreno` | select | `sin` (por defecto), `estreno` o `reestreno` (ya terminó su paso por los cines y vuelve tiempo después). Sale solo los primeros 7 días desde `fechaEstreno` |
| `ultimaFuncion` | fecha | la última función publicada, para los filtros de la lista (`src/sitio/cinevision/ultimaFuncion.ts`) |

Acceso: área Cinevisión.

## funciones

| Campo | Tipo | Notas |
|---|---|---|
| `pelicula`* | relación → `peliculas` | |
| `fechaHora`* | fecha y hora | |
| `idioma`* | select | subtitulada · doblada (limitado a los idiomas de la película) |
| `formato`* | select | 2D · 3D (limitado a los formatos de la película) |
| `borrador` | sí/no | No sale en el sitio. Una función que se superpone con otra publicada (Cinevisión tiene una sala; cada función ocupa la duración de la película) queda en borrador, y no se puede publicar mientras se superponga |

Índices: `(fechaHora)`, `(pelicula, fechaHora)`, `(borrador)`.
Las funciones con `fechaHora` pasada no se consultan en el sitio. Se conservan 90 días y después se borran solas.
Acceso: área Cinevisión; el público no ve los borradores. Vistas de panel propias: la semana (con el selector Semana / Lista), una función (datos, Publicar, Duplicar en otros días y lo que hay ese día; crear lleva a Programar funciones) y Programar funciones (`/admin/collections/funciones/programar`: varias funciones de una película de una vez y Copiar una semana, cualquier semana y repetida en las siguientes).

> **Módulo de entradas.** Con el módulo instalado, cada función suma su sala, si vende por la web y si está suspendida. Una función con entradas vendidas no se edita ni se borra: se suspende o se reprograma. Las colecciones del módulo (cines, salas, tipos de entrada, butacas tomadas, órdenes, entradas y avisos de pago) viven en su plugin y se describen en [`11-modulo-entradas.md`](11-modulo-entradas.md).

## anuncios

| Campo | Tipo | Notas |
|---|---|---|
| `nombre`* | texto | interno |
| `anunciante`* | texto | agrupa los anuncios de un mismo cliente para el reporte |
| `emailReporte` | email | si se completa, recibe el reporte mensual |
| `imagenWeb`* | relación → `medios` | 970×90 exacto |
| `imagenMovil`* | relación → `medios` | 320×100 exacto |
| `imagenRectangulo` | relación → `medios` | 300×250 exacto; para el medio y el final de la nota y para el costado (ver docs/07) |
| `link` | URL | |
| `ubicaciones`* | multiselect | inicio · radio-en-vivo · radio-programacion · radio-entrevistas · noticias-listado · noticias-seccion · noticias-nota · institucional · institucional-formularios |
| `secciones` | relación múltiple → `secciones` | limita Sección y Nota a esas secciones; vacío = todas |
| `desde`* / `hasta`* | fecha | vigencia |
| `peso` | número | 1 por defecto; peso relativo en la rotación de cada ubicación |
| `activo` | checkbox | |
| `impresiones` / `clics` | número | totales, solo lectura |

Las métricas por ubicación y por día van en una tabla aparte (`anunciosMetricas`: anuncio, ubicación, fecha, impresiones, clics) para poder exportarlas a CSV. Si una ubicación no tiene anuncios vigentes, se muestra el aviso propio de la radio configurado en `ajustes`.

Acceso: área Publicidad. El sitio pide los anuncios vigentes; rotan en el navegador. Una tarea diaria avisa 7 días antes de que un anuncio venza.

## mensajes

| Campo | Tipo | Notas |
|---|---|---|
| `tipo`* | select | contacto · sumarse · tarifas · musica |
| `nombre`* | texto | |
| `email`* | email | |
| `telefono` | texto | |
| `datos` | JSON | campos propios de cada formulario (motivo, área de interés, dónde anunciar, presupuesto, plazo, empresa; en música: artista, ciudad, género, link para escucharla y autorización) |
| `mensaje` | textarea | |
| `adjunto` | relación → `archivos` (privado) | máx. 10 MB |
| `estado`* | select | nuevo · leído · respondido |
| `consentimiento`* | checkbox + fecha | aceptación de la política de privacidad (Ley 18.331) |

Creación: solo por `POST /api/formularios/{tipo}` con Turnstile válido y límite de 5 envíos por IP por hora.
Acceso: área Institucional (Editor y Comercial ven los de su tipo). Nadie puede crear desde el panel.
Aviso: la misma ruta, al crear, envía un email al destinatario configurado en Ajustes según el tipo (o al email general si no hay uno), con el email del visitante como respuesta.
Conservación: tarea semanal que borra mensajes y adjuntos de más de 12 meses (24 para `sumarse`).

## paginas ✎

| Campo | Tipo | Notas |
|---|---|---|
| `titulo`* | texto | |
| `slug`* | slug | |
| `cuerpo`* | rich text | |
| `seo` | grupo | |

Uso: textos legales en `/legal/[slug]`. Acceso: área Institucional.

## redirecciones

| Campo | Tipo | Notas |
|---|---|---|
| `desde`* | texto | ruta vieja, única |
| `hacia`* | texto o relación | ruta nueva o documento |
| `tipo` | select | 301 · 302 · 410 (spam y contenido eliminado) |

Se cargan en la migración de WordPress y las crean los hooks de noticias. Acceso: área Sistema.

---

## Fichas globales

### ajustes
`streamUrl`*, `telefono`*, `whatsapp`*, `direccion`, `email`, `redes` (array red/url; red: instagram · facebook · x · youtube · tiktok · whatsapp · spotify), `emailsFormularios` (contacto, sumarse, tarifas, musica; no se publican), `avisoPropio` (`imagenWeb` 970×90, `imagenMovil` 320×100, `imagenRectangulo` 300×250, `link`: el aviso de la radio que ocupa las ubicaciones sin anuncios). Acceso: área Sistema.

### portada
`notaDestacada` (→ noticias, solo publicadas; vacía = automática: la última publicada). Se elige con la estrella de la lista de Noticias; la ficha no está en el menú. Acceso: área Noticias (Publicar).

### portada-cinevision
`peliculasDestacadas` (→ peliculas, varias y en orden, hasta 3; solo publicadas con funciones de hoy a 7 días; vacía = automática: las de la función más próxima). Salen primero en el bloque de Cinevisión del Inicio, y las que salen de cartelera se saltean. No está en el menú: se eligen con la estrella de la lista de Películas (`POST /peliculas/destacadas`, quien publica en Cinevisión). Acceso: área Cinevisión (Editar todo).

### cinevision
`carrusel` (array: `imagenWeb` 2480×768 (se muestra a 1240×384 como máximo, el doble para pantallas retina), `imagenMovil` 390×240, `alt`*, `link`, `orden`), `precios` (array: `concepto`, `precio`; con el módulo de entradas y algún tipo de entrada en venta, el sitio muestra esos precios en su lugar), `promociones` (array), `comoSeCompran` (textarea), `comoLlegar` (`direccion`, `mapaImagen`, `mapaLink`, `telefono`). Acceso: área Cinevisión.

### institucional
`quienesSomos` (rich text: el texto de Quiénes somos, con un subtítulo para cada parte; el bloque «Línea de tiempo» marca dónde van los `hitos`, y sin él van al final), `hitos` (array: `anio`, `titulo`, `texto`; el último dice «Hoy» si es de este año), `serParte` (rich text), `tuMusica` (rich text), `publicidad` (rich text), `kitComercial` (→ archivos, PDF). Acceso: área Institucional.

---

## Relaciones

```mermaid
erDiagram
  ROLES ||--o{ USUARIOS : asigna
  USUARIOS }o--o{ SECCIONES : "puede escribir en"
  USUARIOS |o--o| EQUIPO : "firma como"
  USUARIOS ||--o{ NOTICIAS : "escribe, aprueba, publica"
  USUARIOS ||--o{ REGISTRO_ACTIVIDAD : genera
  SECCIONES ||--o{ NOTICIAS : agrupa
  MEDIOS ||--o{ NOTICIAS : foto
  PROGRAMAS }o--o{ EQUIPO : "conducido por"
  PROGRAMAS ||--o{ HORARIOS : "sale al aire"
  PROGRAMAS ||--o{ EXCEPCIONES_GRILLA : "reemplazado por"
  PROGRAMAS ||--o{ ENTREVISTAS : "emitida en"
  ARCHIVOS ||--o{ ENTREVISTAS : audio
  PELICULAS ||--o{ FUNCIONES : "se proyecta en"
  MEDIOS ||--o{ PELICULAS : afiche
  ANUNCIOS }o--o{ SECCIONES : "segmentado por"
  ANUNCIOS ||--o{ ANUNCIOS_METRICAS : mide
  MEDIOS ||--o{ ANUNCIOS : imagenes
  ARCHIVOS |o--o{ MENSAJES : adjunto
```

Fichas únicas: `portada` → `noticias`; `portada-cinevision` → `peliculas`; `cinevision` → `medios`; `institucional` → `archivos` (kit comercial). `paginas` y `redirecciones` no tienen relaciones.

En PostgreSQL, Payload guarda cada colección en su tabla, las relaciones muchos a muchos en tablas `_rels`, los arrays (como `horarios`) en subtablas y las versiones en tablas `_v`.

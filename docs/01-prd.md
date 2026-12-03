# PRD · Nuevo sitio de Visión FM 96.5

**Cliente:** Visión FM 96.5, Fray Bentos (Río Negro, Uruguay) · **Sitio:** visionfm.com.uy
**Diseño:** Labs Fray Bentos (`design/` en el repo)
**Estado:** borrador para revisión · 2026-10-14

## 1. Problema

El sitio actual es un WordPress con Astra y Elementor en un hosting compartido. Tiene tres problemas que el rediseño tiene que resolver:

1. **Está comprometido.** Hay enlaces ocultos de casinos y una entrada de spam (`1win-plinko…`) indexada en el sitemap.
2. **No existe para Google ni para las IA.** Las notas son solo título e imagen, no hay H1, todo está en "Uncategorized", no hay datos estructurados y la cartelera de Cinevisión se publica como imágenes.
3. **El vivo se corta.** El audio se interrumpe cada vez que el oyente cambia de página.

## 2. Objetivo

Un sitio que trate por igual a las tres partes del medio (radio, redacción y Cinevisión), en el que la radio en vivo esté siempre a un toque y no se corte nunca, y que la redacción y el cine puedan mantener sin ayuda técnica.

## 3. Usuarios

| Usuario | Qué necesita | Desde dónde |
|---|---|---|
| **Oyente** | Escuchar el vivo, saber qué está al aire y qué viene | Celular, sobre todo |
| **Lector** | Noticias locales actualizadas, encontrarlas por sección o búsqueda | Celular y escritorio, llega desde Google, Facebook y WhatsApp |
| **Público de cine** | Qué se da, qué día, a qué hora y cuánto sale | Celular, muchas veces el mismo día |
| **Anunciante** | Tarifas y kit comercial | Escritorio |
| **Periodista** | Publicar rápido desde el celular, con fotos de WhatsApp | Panel |
| **Responsable de Cinevisión** | Cargar películas y la grilla semanal de funciones | Panel |
| **Dirección / editor** | Portada, destacados, programación, anuncios, mensajes | Panel |

## 4. Alcance

### Entra (versión 1)

**Sitio público** (12 páginas del diseño, escritorio y celular):
- Inicio, Radio (En vivo, Programación, Entrevistas), Noticias (listado, sección, nota), Cinevisión (cartelera, película), Institucional (nosotros, sumarse, publicidad, contacto) y textos legales.
- Reproductor único y persistente: el vivo y las entrevistas comparten audio, no se corta al navegar, mini reproductor en celular.
- "Al aire" y "A continuación" en todo el sitio, calculados con la grilla y la hora de Montevideo.
- Un banner rotativo por página (970×90 / 320×100); en Cinevisión va debajo de la cartelera. Nunca en Película.
- Buscador interno en Noticias y Entrevistas.
- Cuatro formularios (contacto, sumarse, tarifas y Enviá tu música; todos con adjunto menos tarifas) con protección contra spam.

**Panel** (Payload, en español):
- Usuarios por invitación con 8 roles de fábrica (Owner, Administrador, Manager, Editor, Periodista, Colaborador, Cinevisión, Comercial; el módulo de entradas suma Boletería y Puerta), permisos por área y acción, y registro de actividad completo (quién, qué, cuándo) con copia inmutable. Roles editables y delegación llegan en la etapa 2, al mes del lanzamiento.
- Noticias con flujo editorial: subir y publicar son pasos separados; quien tiene el permiso Noticias → Publicar publica directo; el resto envía a revisión (aprobar, programar o devolver con comentario).
- Borradores, programación de publicación, vista previa y campos obligatorios.
- Entrevistas con audio, programas y grilla con excepciones (partidos, feriados), equipo, películas y funciones con "Copiar semana anterior", anuncios con impresiones y clics, mensajes de formularios, ajustes generales.
- Imágenes convertidas a WebP/AVIF automáticamente.

**Plataforma:**
- SEO y AEO: metadata, datos estructurados (RadioStation, NewsArticle, Movie, ScreeningEvent), sitemaps, RSS, `llms.txt`.
- Migración de las notas del WordPress, sin spam, con redirecciones 301 para las notas legítimas y 410 para las URL de spam.
- Hosting en VPS con Cloudflare, staging, respaldos diarios, panel con 2FA.

### No entra (versión 1)

- Comentarios de lectores, cuentas de usuario o newsletter.
- Venta de entradas en línea en el lanzamiento. Llega con el **módulo de entradas** de Cinevisión, que se construye apagado y se prende desde el panel cuando el cine carga lo mínimo (ver [`11-modulo-entradas.md`](11-modulo-entradas.md)). Hasta entonces, las entradas se compran en boletería.
- App nativa o notificaciones push.
- Podcast en plataformas externas (Spotify, Apple) y transcripción de entrevistas.
- Roles editables, roles nuevos y delegación de permisos (etapa 2, al mes del lanzamiento).
- Varios idiomas.
- Grabación automática del vivo.

## 5. Requisitos no funcionales

| Tema | Requisito |
|---|---|
| Velocidad | LCP < 1,2 s en usuarios reales (p75) y < 1,5 s en Lighthouse móvil; INP < 150 ms; CLS < 0,05; JS inicial < 120 KB; Lighthouse ≥ 95 |
| Publicación | Una nota publicada aparece en el sitio en menos de 10 s |
| Disponibilidad | Si el VPS se cae, las páginas cacheadas siguen saliendo desde Cloudflare |
| Accesibilidad | WCAG 2.1 AA; el diseño ya trae `aria-*`, foco visible y teclado |
| Seguridad | Sin plugins de terceros, panel detrás de Cloudflare Access, IP del servidor oculta |
| Datos personales | Ley 18.331: consentimiento en formularios, política de privacidad, borrado automático de mensajes y CV |
| Costo | Infraestructura de USD 8–17 por mes |

## 6. Cómo medimos el éxito

A los 3 meses del lanzamiento, comparado con el sitio actual:
- Core Web Vitals en verde en Search Console para todas las URL.
- Notas indexadas en Google y apareciendo en Google News o Discover.
- Cartelera visible en Google con horarios (resultados enriquecidos).
- La redacción publica sin pedir ayuda técnica.
- Cero incidentes de spam o seguridad.
- Tiempo de escucha del vivo desde la web (se mide con eventos de reproducción).

## 7. Reglas acordadas con el cliente

Vienen del diseño y no se cambian sin consultar (ver LEEME del diseñador, sección 11): el vivo y "Al aire" en todas las páginas, una sola publicidad por página y ninguna en la página de cada película (en Cinevisión va debajo de la cartelera, decisión de la radio del 15/10/2026), sin lupa en el header, Nosotros y Contacto dentro de Institucional, la cartelera web solo con afiches, días y no horas en "También en cartelera", y legales a la derecha en el footer.

## 8. Contenido que tiene que aportar la radio

Grilla de programación real, películas y funciones, precios y promociones del cine, dirección, fotos del equipo, URL de Instagram, textos legales, kit comercial en PDF, imagen principal del carrusel, y confirmación del WhatsApp +598 99 318 578 y del teléfono 099 318 578.

## 9. Riesgos

| Riesgo | Mitigación |
|---|---|
| El stream solo sirve HTTP y el navegador lo bloquea | Pedir URL HTTPS al proveedor; si no hay, proxy en el VPS |
| El contenido real llega tarde | Se lanza con lo cargado; las secciones vacías tienen estados vacíos diseñados |
| Las notas viejas no tienen texto | Se migran igual con redirección; la prensa completa las más vistas |
| La redacción no adopta el panel | Capacitación y campos obligatorios simples; publicación desde el celular |

## 10. Decisiones tomadas

- Next.js + Payload CMS en un solo proyecto, PostgreSQL, Cloudflare R2 para archivos (elegido el 2026-10-14 frente a Astro).
- VPS con Coolify detrás de Cloudflare.
- URL bajo las cuatro secciones del menú; `/radio` redirige a `/radio/programacion`.
- Publicar es el permiso Noticias → Publicar, por persona; por defecto el Periodista y el Colaborador no lo tienen y sus notas pasan por revisión (2026-10-14).
- Permisos en dos etapas: roles fijos al lanzar, grilla editable y delegación al mes (2026-10-14).
- Se construye y prueba en cuentas de la agencia; se presenta a la radio y, si firma, se traspasa a cuentas de la radio (2026-10-14).
- El Owner es alguien de la radio; la agencia tiene un usuario Administrador mientras dure el contrato (2026-10-14).
- Ramas: cada cambio entra por PR a `staging` y de `staging` a `main` (2026-10-14).
- La API de Payload vive en `/cms-api`, detrás de Cloudflare Access igual que `/admin` (segunda revisión, 2026-10-14).
- Revisiones completas de la arquitectura en `06-revision.md` (primera y segunda).

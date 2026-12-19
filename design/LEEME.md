# Visión FM 96.5 — Rediseño del sitio web (web y mobile)

Propuesta de diseño de **Labs Fray Bentos** para Visión FM 96.5 (Fray Bentos, Río Negro, Uruguay) — sitio actual: https://visionfm.com.uy/

Este paquete es la entrega de diseño para desarrollo. Está pensado para que una IA o un desarrollador implemente el sitio sin tener que adivinar. Leé este archivo completo antes de empezar.

---

## 1. Qué es Visión

Un medio local con **tres partes que conviven en el mismo edificio**:

1. **La radio** (FM 96.5): transmisión en vivo, programación, conductores, entrevistas.
2. **La redacción de noticias**: portal de noticias locales con secciones.
3. **Cinevisión**: el cine de Fray Bentos (cartelera, estrenos, funciones, entradas).

Más una parte **Institucional** (quiénes somos, historia, equipo, ser parte, tu música, publicidad, contacto).

El sitio debe tratar las tres partes por igual, pero la radio en vivo es lo que nunca puede faltar: **el botón "Escuchar en vivo" y la información de qué está al aire deben estar presentes en todo el sitio.**

---

## 2. Contenido del zip

| Carpeta | Qué contiene | Para qué usarla |
|---|---|---|
| `capturas/` | PNG de página completa de cada pantalla (web a 1440 px; mobile a 390 px, en 2x) y algunos estados interactivos | **Referencia visual principal.** Así debe verse. |
| `html/` | Cada pantalla renderizada como **HTML estático** con estilos inline y textos reales del diseño | Referencia exacta de estructura, textos, medidas, colores y tipografía. Se abre en cualquier navegador. |
| `fuente-diseno/` | Archivos originales del lienzo de diseño (`*.dc.html`) + `canvas.json` | Fuente original. Incluye la lógica de estados (ver sección 3). |
| `LEEME.md` | Este documento | Especificación funcional. |

### Correspondencia de archivos

| Página | Web (`html/` y `capturas/`) | Mobile | Fuente web | Fuente mobile |
|---|---|---|---|---|
| Inicio | `web-inicio` | `mobile-inicio` | `Main.dc.html` | `Mobile-Inicio.dc.html` |
| En vivo (reproductor) | — (en web es el hero del Inicio) | `mobile-en-vivo` | — | `Mobile-EnVivo.dc.html` |
| Noticias (listado) | `web-noticias` | `mobile-noticias` | `Noticias.dc.html` | `Mobile-Noticias.dc.html` |
| Nota (artículo) | `web-nota` | `mobile-nota` | `Nota.dc.html` | `Mobile-Nota.dc.html` |
| Programación | `web-programacion` | `mobile-programacion` | `Programacion.dc.html` | `Mobile-Programacion.dc.html` |
| Entrevistas | `web-entrevistas` | `mobile-entrevistas` | `Entrevistas.dc.html` | `Mobile-Entrevistas.dc.html` |
| Cinevisión | `web-cinevision` | `mobile-cinevision` | `Cinevision.dc.html` | `Mobile-Cinevision.dc.html` |
| Película (ficha) | `web-pelicula` | `mobile-pelicula` | `Pelicula.dc.html` | `Mobile-Pelicula.dc.html` |
| Institucional | `web-institucional` | `mobile-institucional` | `Institucional.dc.html` | `Mobile-Institucional.dc.html` |
| Quiero sumarme | `web-sumarse` | `mobile-sumarse` | `Sumarse.dc.html` | `Mobile-Sumarse.dc.html` |
| Pedir tarifas | `web-tarifas` | `mobile-tarifas` | `Tarifas.dc.html` | `Mobile-Tarifas.dc.html` |
| Contacto | `web-contacto` | `mobile-contacto` | `Contacto.dc.html` | `Mobile-Contacto.dc.html` |

Capturas de estados extra:
- `web-inicio--menu-abierto.png`: menú desplegable del header (ej. Noticias).
- `web-inicio--reproduciendo.png`: botón en estado "Pausar".
- `mobile-inicio--menu-abierto.png`: menú hamburguesa abierto con un grupo expandido.
- `mobile-inicio--reproduciendo.png`: mini reproductor fijo abajo mientras suena la radio.
- `web-cinevision--imagen-2.png`: carrusel de Cinevisión en la segunda imagen.

**Importante:** "web" y "mobile" son **dos puntos de corte del mismo sitio**, no dos sitios. Implementar un único sitio responsive (sugerido: diseño mobile hasta ~768 px, diseño web desde ~1024 px, y una transición razonable entre ambos).

---

## 3. Cómo leer los archivos de `fuente-diseno/`

Son HTML con una pequeña capa de plantilla:

- `<x-dc>` envuelve la página. `<helmet>` contiene fuentes y estilos globales.
- `{{ algo }}` es un valor que viene de la lógica (ver `renderVals()` en el `<script>` del final).
- `<sc-for list="{{ lista }}" as="item">` repite su contenido por cada elemento.
- `<sc-if value="{{ condicion }}">` muestra el contenido solo si la condición es verdadera.
- El `<script type="text/x-dc">` define `class Component` con:
  - `this.state`: estado de la UI (menú abierto, radio sonando, día elegido, imagen del carrusel, etc.).
  - `renderVals()`: datos de ejemplo y cálculos. **Los arrays de ahí son el modelo de datos de ejemplo.**
  - `onClick="{{ fn }}"`: la acción del botón (normalmente un `setState`).
- `data-props` → `accent`: color de acento (por defecto `#C03A0B`).
- Los links entre páginas usan nombres `*.dc.html`. En `html/` ya están reescritos a los nombres estáticos. En la implementación real usar las URLs de la sección 5.

---

## 4. Sistema visual

### Colores
| Token | Valor | Uso |
|---|---|---|
| `ink` | `#13161D` | Texto principal, fondos oscuros (hero en vivo, footer), botones secundarios, líneas gruesas. El sitio es de lectura: el texto y los títulos siguen en este casi negro |
| `marino` | `#011023` | Azul institucional (27/11/2026, oscurecido el mismo día), **solo** en el encabezado y el hero del Inicio: logo, línea de 3 px del header (solo en web: en el celular no va), título, frase, panel y botón de contorno del hero |
| `marino-barra` | `#000F23` | Fondo de la barra superior (web) |
| `marino-menu` | `#091223` | Texto del menú principal (web y celular) |
| `accent` | `#C03A0B` | Botón "Escuchar en vivo", kickers/etiquetas de sección, botones principales |
| `live` | `#FF7A45` / `#FF9A6E` | Indicador "Al aire" (cuadradito) y texto "Al aire" sobre fondo oscuro |
| `rule` | `#D9D7D2` | Líneas divisorias finas |
| `soft` | `#F3F2EF` | Fondos suaves (banda de Cinevisión en Inicio, campos de formulario, chips) |
| `placeholder` | `#E6E3DC` | Cajas de imagen sin foto |
| `ad-bg` | `#ECEAE5` + borde punteado `#A9A59C` | Espacios publicitarios |
| Grises de texto | `#3B3F48` (cuerpo secundario), `#545862` (metadatos), `#9EA3AE` / `#C9CCD3` (sobre oscuro) | |
| Carrusel de cine | fondo gris `#D4D2CD` / `#CBC9C3`; negativos `#1C1D21` con perforaciones `#D9D7D2` | |

### Tipografía (Google Fonts)
- **Libre Franklin** (500–800): titulares, nombres de programas, títulos de sección.
- **Public Sans** (400–800): cuerpo, UI, botones, etiquetas.
- **Newsreader** (700): **solo el logotipo "Visión"**.
- **El nombre se escribe "Visión FM 96.5"**: primero FM y después la frecuencia, también en el logo y en los datos para Google. "96.5 FM" era un error del logo original. El logo va siempre apilado, "Visión" y debajo "FM 96.5" terminando en el borde de la N: en el header, el footer, la imagen para compartir, la pantalla de ingreso del panel y la página de error. Las páginas de Radio quedan como estaban (25/11/2026).
- Etiquetas, botones y kickers: MAYÚSCULAS, peso 800, `letter-spacing` 0.08–0.14em, 11–14 px.

### Formas y layout
- **Esquinas rectas** en todo (botones, tarjetas, campos). Excepciones redondas: el botón play del header mobile, los botones play del reproductor, los íconos de redes del footer y las flechas del carrusel.
- Contenedor web: `max-width: 1240px`, padding lateral 24 px. Mobile: padding lateral 16 px.
- Títulos de sección: texto grande + **línea inferior de 3 px `ink`**.
- Pestañas/filtros: texto en mayúsculas; activa = peso 800, en negro, sobre un **recuadro blanco** rectangular con esquinas de 8 px, borde gris perla (`linea`) y sombra suave. La fila no lleva línea gris abajo (14/12/2026; reemplaza al subrayado y al pozo, que queda solo en la navegación principal).
- Campos de formulario: fondo `soft`, sin borde, solo `border-bottom: 2px ink`, alto mínimo 48 px.
- Áreas táctiles mínimas de 44–48 px.

---

## 5. Mapa del sitio y navegación

URLs sugeridas:

```
/                         Inicio
/en-vivo                  Reproductor (pantalla dedicada en mobile)
/programacion             Programación
/entrevistas              Entrevistas (archivo con buscador)
/noticias                 Noticias (+ /noticias/{seccion})
/noticias/{slug}          Nota
/cinevision               Cinevisión (#cartelera, #estrenos, #entradas)
/cinevision/{slug}        Película
/institucional            Institucional (seis tarjetas blancas con ícono arriba a la derecha y "Entrar": /nosotros, /equipo, /sumarse, /musica, /publicidad, /contacto)
/sumarse                  Quiero sumarme
/musica                   Enviá tu música (en el sitio, /institucional/musica)
/tarifas                  Pedir tarifas (publicidad)
/contacto                 Contacto
```

**Menú principal** (igual en web y mobile):
- **Radio:** En vivo · Programación · Entrevistas · Conductores
- **Noticias:** Últimas noticias · Locales · Nacionales · Policiales · Deportes · Cultura · Opinión
- **Cinevisión:** Cartelera · Estrenos · Entradas y precios · Cómo llegar
- **Institucional:** Quiénes somos · Equipo · Ser parte · Enviá tu música · Publicidad · Contacto (cada uno con su página)

En web (3/12/2026) el menú son **cinco links directos, sin desplegables**: **Programación**, **Entrevistas**, **Noticias**, **Cinevisión** e **Institucional**. Cada página muestra sus propias opciones (las secciones de Noticias, las anclas de Cinevisión y las páginas de Institucional). El link de la página actual, o de una de las de adentro, va subrayado en `accent`. En web **no hay página En vivo**: `/radio/en-vivo` lleva al Inicio, y el pie la muestra solo en el celular. En mobile es un menú hamburguesa (27/11/2026) con cuatro accesos directos, **Noticias**, **Programación**, **Entrevistas** y **Cinevisión**, que llevan a su página sin desplegar; después **Institucional**, el único grupo que se abre con + / −, y al final "Llamá a la radio: 099 318 578". "En vivo" no va: el play está en el header.

⚠️ **Links a corregir:** en los diseños web, algunos links del footer apuntan a anclas del Inicio (`Main.dc.html#cine`, `#nosotros`, `#contacto`, `#programacion`). **Deben apuntar a las páginas reales** según el mapa de arriba. También están sin destino: Instagram (`#`), Aviso legal, Privacidad, Cookies, Condiciones de uso y "Labs Fray Bentos".

---

## 6. Componentes globales

### Web
- **Barra superior oscura:** fecha del día · "■ AL AIRE {programa} · {conductor}" · "Llamá a la radio: 099 318 578" (link `tel:`).
- **Header:** logotipo "Visión FM 96.5" (link al Inicio) · menú de cinco links directos (3/12/2026) · botón **"■ Escuchar en vivo"** (pasa a "Pausar" mientras suena). Línea inferior de 3 px.
- **Footer oscuro:** marca + descripción · columnas La radio / Cinevisión / Noticias / Institucional (con ciudad e íconos de Instagram, Facebook y WhatsApp) · fila legal: © a la izquierda; Aviso legal · Privacidad · Cookies · Condiciones de uso · Publicidad · "Desarrollado por Labs Fray Bentos" a la derecha.

### Mobile
- **Header:** logotipo + **botón play redondo** (inicia o pausa la radio) + hamburguesa. Debajo, la fecha. La línea de 3 px va de borde a borde.
- **Mini reproductor fijo abajo** (solo mientras la radio suena): programa actual, botón pausa y link a `/en-vivo`. El footer tiene padding inferior extra para que no lo tape.
- **Footer:** marca + "Radio, noticias y cine en Fray Bentos desde 2005." + íconos de redes · grilla 2×2 (Radio / Noticias / Cinevisión / Institucional) · ciudad · links legales · © · "Desarrollado por Labs Fray Bentos".

### Publicidad (una sola por página, arriba)
- Web: banner **970×90 rotativo** debajo del header (en Inicio, entre el hero en vivo y Noticias; en Nota, por encima del título). Sin rótulo arriba (30/11/2026): se ve el aviso y nada más. El espacio libre es una caja con "PUBLICIDAD" adentro, que lleva a anunciar.
- Mobile: banner **320×100 rotativo** en la posición equivalente (en Inicio reemplaza a los dos últimos ítems de "A continuación").
- **Cinevisión, Película y sus versiones mobile NO llevan publicidad**: ese lugar es para el carrusel.

### Bloque "Participá"
Recuadro con borde de 2 px: kicker "PARTICIPÁ", título "¿Tenés una noticia? Mandala a la redacción.", bajada "Fotos, audios, avisos o lo que esté pasando en tu barrio." y dos botones: **WhatsApp** (`https://wa.me/59899318578`, en `accent`) y **Escribinos →** (a `/contacto`). Va al final del Inicio (web y mobile) y al final de Noticias mobile.

### Otros
- **Paginación numerada** (1, 2, … n, anterior / siguiente) en listados de noticias y entrevistas.
- **Buscador interno por sección** (Noticias, Entrevistas). **No** hay lupa global en el header.

---

## 7. Página por página

**Inicio**
1. **Hero** (fondo blanco, 27/11/2026, acomodado por Maximiliano en su pantalla de 1529 px): título en tres renglones "Visión FM 96.5 / la radio de / Fray Bentos" en **Inter Tight** 800 (71 px en web; el resto del sitio sigue con Libre Franklin), la frase en negro y en web en tres renglones, una idea por renglón ("Escuchá la radio en vivo," / "leé las noticias de Fray Bentos y Río Negro" / "y mirá la cartelera de Cinevisión."), y los botones "Escuchar en vivo" y "Programación completa" (puntas de 3 px, play redondeado). Detrás, en web, el **dibujo del Anglo** con el muelle y el río, con más líneas de agua abajo para llenar el espacio debajo de los botones; se apaga apenas hacia la izquierda y hacia abajo. Desde el 28/11/2026 el dibujo **se mueve**: un video lento de Higgsfield de ida y vuelta (5,7 s en loop, sin audio; WebM y MP4 de respaldo; 0,6 MB en web y uno recortado de 0,27 MB en el celular, con el mismo encuadre de antes). Siempre se ve primero la imagen quieta (el primer cuadro), que queda si el video no carga, con "reducir movimiento" o con el ahorro de datos. Encima del muelle **flota** el panel (también en el celular, con un movimiento suave que solo anima el transform; la sombra de abajo queda quieta desde el 30/11/2026, porque si también latía trababa el deslizar de costado de Noticias con la radio sonando) del programa al aire (esquinas de 8 px, borde tinta y sombra): en la cabecera, con el cuadradito, el **nombre del programa al aire** (o "A continuación" si no hay ninguno), la fecha y la barra de avance; debajo, los tres que siguen ("Después" y "Más tarde"). Abajo al medio, en web, "Deslizá para seguir" titila y su flecha baja y sube. Con "reducir movimiento" el panel y la invitación quedan quietos. En el celular (28/11/2026, desde una imagen que eligió Maximiliano) el título es **"La radio de / Fray Bentos / siempre con vos"** en **Montserrat** Bold, alineado a la izquierda y a 37 px de cada borde (alineado con el texto del panel), con el espaciado apretado (−0,065 em) y el interlineado de esa imagen: "Fray Bentos" (en naranja) y "siempre con vos" llenan el ancho y "La radio de" queda más corto. "Visión FM 96.5" sigue en el título para los buscadores, sin verse, y **no va la frase**. En el Inicio del celular, el encabezado y el hero van sobre **crema** (`--color-crema`, #FAF5EB) y **sin la línea** de abajo del encabezado, tampoco al bajar (desde el 29/11/2026 ninguna página del celular la lleva: en las demás, al bajar, el encabezado toma una sombra suave en su lugar, como piden Material y las guías de Apple); la crema termina en el panel y la publicidad va sobre blanco. El fondo blanco del dibujo toma el color de la crema. En el celular, el dibujo va entre el título y el panel, y **no** se repite el botón "Escuchar en vivo": ya está el play del encabezado. La página **Radio → En vivo** queda solo en el celular y la tablet, como reproductor a pantalla completa; en web lleva al Inicio (3/12/2026). El botón "Escuchar en vivo" del header, en todas las páginas, lleva el mismo play redondeado y las mismas puntas. El menú de web no despliega nada al pasar el mouse (3/12/2026).
2. Publicidad 970×90.
3. **Noticias:** tira de secciones · nota destacada grande a la izquierda (ocupa 2 filas) · 4 notas chicas en grilla 2×2 a la derecha · botón "Todas las noticias".
4. **Cinevisión** (banda gris): película destacada (afiche, título, género · duración · calificación, sinopsis, botones Ver tráiler → `/cinevision/{slug}#trailer` y Ver funciones → `#funciones`) + "También en cartelera" (afiche, título, género · calificación y **solo los días**, sin horarios). En web, a la derecha del título va solo "Cartelera completa", sin "Cartelera del … al …" (7/11/2026).
5. **Entrevistas:** últimas 4 entrevistas con botón play y "Todas las entrevistas", sin buscador (6/11/2026: para buscar está el archivo).
6. Bloque **Participá**.

En mobile el orden es el mismo; la película destacada **debe mostrar género, duración y calificación**. En mobile (8/11/2026), las 4 notas chicas usan la misma fila que el archivo de Noticias (foto 4:3 de 128×96 a la derecha) y "Todas las entrevistas" es el mismo botón oscuro a todo el ancho que "Todas las noticias" y "Cartelera completa".

**Noticias:** título, tira de secciones (Locales, Nacionales, Policiales, Deportes, Cultura, Opinión), buscador interno, destacada, "Últimas noticias", "Archivo" y paginación numerada.

**Nota:** sección, título, bajada, autor y fecha, foto principal con epígrafe, cuerpo con cita, "Seguí leyendo". En mobile el header es el estándar (hamburguesa); no hay botón de compartir propio porque el teléfono ya lo trae.

**Programación:** banda "Al aire ahora" con botón en vivo, pestañas por día (Lunes a Domingo) y grilla horario · programa · descripción · conducción, con estado "Al aire" en el programa actual: va en una tarjeta de vidrio sobre la foto del programa desenfocada, con el ecualizador naranja y "Al aire" en negro, sin play (14/12/2026; antes, fondo oscuro con marca naranja a la izquierda). Sin "Las voces de Visión" debajo (17/12/2026): el equipo está en Institucional.

**Entrevistas:** buscador, entrevista destacada con reproductor, listado con fecha, programa y duración, y paginación.
- El encabezado de cada entrevista (14/12/2026) es una tarjeta con el título primero, todo parejo, y abajo el programa, la fecha y el play; en web es de vidrio sobre la foto del programa desenfocada, con un cuadrado de publicidad a la par. No hay reproductor grande: el reproductor es la barra de abajo. La consola naranja del 13/12/2026 quedó guardada para otra cosa; diseño y decisiones en [`reproductor-entrevista/`](reproductor-entrevista/LEEME.md).

**Cinevisión**
- **Carrusel** a todo el ancho (web 1440×640; mobile 390×240). En el celular (29/11/2026) va con **12 px de margen** a los costados, **esquinas redondeadas de 14 px** y **212 px de alto** a 390 de ancho (366×212, proporcional a la pantalla). La imagen del celular se sigue cargando en 390×240 y se recorta apenas arriba y abajo. Hoy son espacios grises "Imagen principal", "Imagen 2"… para insertar imágenes; la imagen principal se diseñará aparte.
  - Los **indicadores no son puntos: son negativos de película chicos** (base `#1C1D21`, 3 perforaciones arriba y abajo, ventana gris). El activo tiene ventana clara, borde fino blanco y escala ×1.15. Se pueden tocar.
  - En web hay flechas redondas a los costados.
- **Cartelera** con filtro por día (Todos / Vie / Sáb / Dom):
  - Web: **solo afiches**, sin texto.
  - Mobile: **grilla de 2 columnas**, afiche + nombre debajo, **centrado** con el afiche (29/11/2026).
  - Cada afiche lleva a la página de la película.
  - Título (29/11/2026): **CARTELERA** en mayúsculas y **sin la línea** de abajo, del mismo tamaño que PRÓXIMOS ESTRENOS: 28 px en el celular (o menos si la pantalla no alcanza) y 52 px en web. A la derecha, el botón **Compra rápida**: borde tinta de 2 px, letras en negrita espaciada y el "+" en un bloque naranja con el costado cortado en diagonal. Las mayúsculas de CARTELERA van justo del borde de adentro de arriba al borde de adentro de abajo del botón (25 px de alto en el celular, 44 en web), con el trazo por fuera. Por ahora baja a Entradas y cómo llegar. Debajo del botón, la fecha chica, gris y sin negrita ("Del 29/11 al 5/12").
  - Los días, en el celular, van en la cinta con el **"+" que late** a la derecha, como las demás pestañas del sitio.
- **Próximos estrenos:** afiche + "Estreno: [FECHA]" debajo (mobile: carrusel horizontal con nombre y fecha). La fecha va en una cinta naranja en la esquina del afiche ("ESTRENO 16 DIC"), en web desde el 7/11/2026 y en el celular desde el 8/11/2026, donde abajo del afiche queda solo el nombre. En web el afiche lleva además el mismo hover que la cartelera (título y género). El título **PRÓXIMOS ESTRENOS** va en mayúsculas y sin línea (29/11/2026), al tamaño de CARTELERA en web (52 px) y **siempre en un renglón**: en el celular, 28 px o menos si la pantalla no alcanza, y centrado. Los nombres abajo del afiche van centrados.
- ~~Entradas y precios~~: desde el 30/11/2026 la página **no lleva** la sección de entradas, precios y el botón para llamar (los precios siguen en la página de cada película). Al final va solo **el mapa de Google** con la dirección que se carga en el panel (220 px de alto en el celular, 320 en web, a todo el ancho) y, debajo, la dirección chica, gris y a la derecha. "Compra rápida" y el link "Cómo llegar" del menú y del pie llevan ahí.

**Película (`/cinevision/{slug}`)**
- Ruta (web) o "‹ Cartelera" (mobile).
- Franja oscura con afiche, etiqueta "Estreno", título, título original · año, calificación en recuadro, género, duración, idioma ("Subtitulada y doblada") y formato (2D). En web lleva además la **sinopsis corta**. **Sin botones** de Ver funciones o Ver tráiler.
- **Web:** fila de dos columnas de igual alto: **Tráiler** (video 16:9) a la izquierda y **Funciones** a la derecha. Funciones tiene pestañas por día (repartidas a lo ancho cuando son 5 o más; con menos, una al lado de la otra como en mobile, 8/11/2026), horarios con chips de idioma y formato, y al pie los precios y "Las entradas se compran en boletería…". **No** lleva botón "Cómo llegar". Debajo, la **Ficha técnica** a todo el ancho en 2 columnas, y después "También en cartelera". **No** hay sección "Sinopsis" aparte.
- **Mobile:** Funciones (pestañas, horarios, precios y cómo se compran) → Tráiler → **Sinopsis** → Ficha técnica → También en cartelera.

**Institucional** (3/12/2026): ya no es una página larga con anclas. Debajo del título van **seis tarjetas**, una por página: **Quiénes somos** (`/institucional/nosotros`), **Equipo** (`/institucional/equipo`), **Ser parte** (`/institucional/sumarse`), **Tu música** (`/institucional/musica`), **Publicidad** (`/institucional/publicidad`) y **Contacto** (`/institucional/contacto`). Van de a tres por fila en computadora, de a dos en tablet y una debajo de la otra en el celular. Cada tarjeta lleva el número en `accent`, el título, una línea que dice qué hay adentro y "Entrar →", con borde `ink` y una línea `accent` corta arriba. Al pasar el mouse (o llegar con Tab) se pone `ink` con texto blanco, sube 4 px con sombra, la línea de arriba se completa y la flecha avanza. Con "reducir movimiento" solo cambia el color.

Las páginas de adentro comparten la cabecera de los formularios: publicidad, ruta "Institucional / …", kicker, título y bajada. **Quiénes somos** lleva el texto de la radio y **Nuestra historia** (línea de tiempo de hitos). En el celular (19/12/2026) una línea naranja baja sobre la gris siguiendo el dedo y cada punto se prende cuando la línea lo alcanza; si se sube, vuelve. En tablet solo se prenden los puntos. Con "reducir movimiento" todo queda prendido y quieto. Los textos de Ser parte, Tu música y Publicidad que se cargan en el panel van como bajada de su página.

**Equipo** va en este orden:
1. **Dirección.**
2. **Producción general.**
3. **Conducción.**
4. **Columnistas y colaboradores.**
5. **Equipo técnico.**

Cada área lleva su título y arranca su propia fila, y todas usan la **misma tarjeta** (8/11/2026): la foto llena un cuadro 4:5, recortada hacia arriba para no cortar la cara, y el nombre y el puesto van en una **franja oscura** (`ink`, con un filete `accent` arriba) sobre la parte de abajo de la foto. Van cuatro tarjetas por fila en computadora, tres en tablet y dos en el celular.

**Quiero sumarme:** formulario con área de interés, datos personales, mensaje y adjunto (CV, audio o video), más los pasos de "Cómo funciona". Es para trabajar en la radio.

**Enviá tu música:** la puerta de los artistas y las bandas, aparte de Ser parte (8/11/2026). En Institucional va su propia tarjeta, **Tu música**, entre Ser parte y Publicidad, y en el menú va "Enviá tu música" después de Ser parte. La página repite el armazón de Quiero sumarme: pasos de "Cómo funciona" y formulario con artista o banda, nombre, email, teléfono, ciudad y género (estos tres opcionales), **link para escucharla** (obligatorio), el tema en MP3 (opcional), un mensaje (opcional) y la casilla con la que el artista autoriza a pasarlo en la radio. Los envíos llegan a Mensajes con el tipo Música.

**Pedir tarifas:** formulario comercial que pregunta dónde se quiere anunciar (Radio, Web o Cine, multiselección), datos de la empresa, presupuesto y plazo. Ofrece la **descarga del kit comercial en PDF**. Los pedidos van a un email o planilla comercial.

**Contacto:** texto, dirección e íconos de redes; formulario con nombre, email, motivo (Noticia o aviso / Publicidad / Ser parte / Cinevisión / Otro), mensaje y **adjuntar archivo**.

---

## 8. Comportamientos clave

1. **Radio en vivo:**
   - El reproductor es uno solo para todo el sitio. Lo ideal es que **no se corte al cambiar de página**: hacerlo como SPA, con layout persistente o con un reproductor fijo fuera del área que se recarga.
   - Todos los botones de play o "Escuchar en vivo" controlan ese mismo audio y reflejan su estado (Escuchar en vivo ↔ Pausar).
2. **"Al aire" y "A continuación"** se calculan con la grilla de programación y la hora de Uruguay (America/Montevideo).
3. **Cartelera:** el filtro por día cambia qué películas se ven. En la página de la película, las pestañas por día cambian los horarios.
4. **Carrusel de Cinevisión:** flechas, toque en los negativos y deslizar con el dedo en mobile. Autoavance opcional, que se pausa al interactuar. Es infinito: después de la última sigue la primera, sin rebobinar. En el celular cada deslizada pasa una sola imagen y, por más rápido que se deslice, nunca se traba contra el final (8/11/2026).
5. **Formularios:** validación, adjuntos con límite de tamaño ([X] MB a definir) y confirmación de envío.
6. **Accesibilidad:** el HTML ya trae `aria-label`, `aria-expanded`, `aria-pressed` y `aria-current`. Mantenerlos y asegurar foco visible y navegación con teclado.
7. **Movimiento del hero de Radio → En vivo (24/11/2026; hasta el 25/11/2026 era también el del Inicio):** cada movimiento cuenta algo que pasa en la radio. Con "reducir movimiento" todo queda quieto.
   - Mientras la radio suena, el cuadrito naranja de "Al aire" (hero y barra de arriba) se vuelve tres barritas que se mueven.
   - Al dar play, cuando el audio arranca, sale del botón del hero una onda de cuadritos naranja que recorre la foto y se apaga en menos de dos segundos. Pasa una vez por play: una reconexión sola no la dispara.
   - Cuando empieza otro programa, el nombre y el horario nuevos suben en el lugar de los viejos, la barra de avance se completa y arranca de cero, y "A continuación" corre un lugar.
   - Los botones de la radio se achican un poco al apretarlos, y el ícono y el texto cambian con un fundido sin que el botón cambie de ancho.
   - En web, el panel de "A continuación" flota sobre la foto: sube y baja 6 px muy despacio (una vuelta cada 7 segundos) y la sombra se queda abajo, un poco más clara cuando el panel sube. Es el único movimiento que no cuenta algo de la radio: está para que el panel se sienta liviano sobre la foto. En el celular y la tablet queda quieto.
   - No van: texto que entra animado al abrir la página, efectos al hacer scroll, cuadritos que titilan todo el tiempo, barritas que sigan la música de verdad ni video de fondo.

---

## 9. Modelo de datos sugerido

- **Programa:** nombre, descripción, conductores[], días[], hora_inicio, hora_fin, foto.
- **Persona del equipo:** nombre, rol, grupo (dirección | producción general | conducción | columnistas y colaboradores | técnico), foto, orden.
- **Nota:** título, bajada, cuerpo, sección (Locales | Nacionales | Policiales | Deportes | Cultura | Opinión), autor, fecha, foto, epígrafe, destacada.
- **Entrevista:** entrevistado/a, tema, programa, fecha, duración, audio_url, foto.
- **Película:**
  - Datos: título, título_original, año, género, duración, calificación, idiomas (subtitulada / doblada), formato (2D / 3D), sinopsis, afiche, tráiler_url (YouTube).
  - Créditos: dirección, reparto, guion, país, idioma original, distribuidora.
  - Estado: es_estreno, fecha_estreno (para próximos estrenos).
  - **funciones[]:** fecha, hora, idioma, formato.
- **Imagen del carrusel:** imagen web, imagen mobile, alt, link opcional, orden.
- **Anuncio:** imagen 970×90, imagen 320×100, link, vigencia, orden de rotación.
- **Configuración:** URL del stream, teléfono, WhatsApp, dirección, redes, precios de entradas.

Se recomienda un CMS sencillo para que la radio cargue notas, cartelera, funciones, programación y anuncios sin ayuda técnica.

---

## 10. Datos pendientes (placeholders)

Todo lo que aparece entre corchetes `[ASÍ]` es contenido que falta y no hay que inventarlo. Lo principal:

- **Radio:** horarios y programas de la grilla ([HORARIO], [PROGRAMA], [CONDUCCIÓN], [DESCRIPCIÓN DEL PROGRAMA]).
- **Cine:** películas, funciones, precios y cómo se compran las entradas ([PELÍCULA], [AFICHE], [HORA], [PRECIO], [PROMOCIÓN], [CÓMO SE COMPRAN]) y la dirección del cine/radio ([DIRECCIÓN]).
- **Contenido:** fotos ([FOTO]) y entrevistas ([ENTREVISTADO/A], [TEMA], [DURACIÓN]).
- **Contacto y redes:** URL de Instagram. Confirmar WhatsApp **+598 99 318 578** y teléfono **099 318 578**.
- **Legales y comerciales:** textos legales (aviso legal, privacidad, cookies, condiciones) y kit comercial en PDF.

Datos ya confirmados que sí se usan:
- Facebook: https://www.facebook.com/VisionFMFrayBentos/
- Programa de ejemplo al aire: "Visión Temprana" con Idilia Rodríguez.
- Conductores: Idilia Rodríguez (producción y conducción), Luper Orellano, Mariana Ferreyra, Meylin Cóceres, Antonio Albarracín, Paolo Piazzolli.
- Las noticias de ejemplo con título real se tomaron del sitio actual.

⚠️ El sitio actual tiene **enlaces de spam de casinos inyectados**. No migrar contenido del sitio viejo sin limpiarlo.

---

## 11. Reglas de diseño acordadas con el cliente (no cambiar sin consultar)

- El botón **"Escuchar en vivo"** y la info de **qué está al aire** van siempre y en todas las páginas.
- **Una sola publicidad por página**, en la zona de primer impacto, y ninguna en Cinevisión ni en Película.
- La lupa **no** va en el header; cada sección tiene su propio buscador.
- "Nosotros" y "Contacto" viven dentro de **Institucional**.
- En la cartelera web va **solo el afiche**. En mobile, afiche + nombre en 2 columnas.
- En "También en cartelera" del Inicio se muestran los **días, no las horas**.
- La película destacada del Inicio muestra **género, duración y calificación** (también en mobile).
- En la Nota mobile no hay botón de compartir propio: el header es el estándar con hamburguesa.
- Footer: legales y "Desarrollado por Labs Fray Bentos" a la derecha, y redes con **íconos** (no nombres escritos).

# Reproductor de entrevistas en web

Diseño aprobado por Maximiliano el 13/12/2026 para el encabezado de cada entrevista
(`/radio/entrevistas/[slug]`), desde 1024 px de ancho.

**Guardado desde el 14/12/2026:** la página de la entrevista dejó de llevar reproductor grande, en web y en
el celular (ver "Encabezado de la entrevista sin reproductor", abajo). La consola queda en el repositorio,
entera y sin usar, porque Maximiliano la quiere para otra cosa más adelante.

A la izquierda, una tarjeta de vidrio con el programa, el título y los datos de la entrevista, sobre la
foto del programa desenfocada. A la derecha, la consola: una placa blanca con la línea de tiempo en curva
y, encima, la tapa naranja con el play, la perilla y los botones.

## Mapa de partes

Cada parte tiene un código para pedir cambios con precisión ("T7 más chica", "C13 sin el borde"):

- [`mapa-1-seccion-y-tarjeta.jpg`](mapa-1-seccion-y-tarjeta.jpg): **S1 a S4** (la página, la sección,
  la imagen del programa y su fundido) y **T1 a T10** (la tarjeta). T11 (Descargar) y T12 (el sello de
  "audio a demanda") se sacaron.
- [`mapa-2-placas-tapa-grabados.jpg`](mapa-2-placas-tapa-grabados.jpg): **P1 a P16** (placas, tapa,
  vidrios, remaches y sombras) y **G1 a G12** (surcos, lentes, destellos e hilos dorados).
- [`mapa-3-controles-linea-de-tiempo.jpg`](mapa-3-controles-linea-de-tiempo.jpg): **C1 a C14** (play,
  perilla y botones) y **L1 a L11** (riel, avance, cursor, marcas y tiempos).

## Lo que se decidió

- Naranja `#F9530A`. El título va en Playfair Display negrita, todo parejo: mismo color y misma letra (14/12/2026; antes el
  tema iba en itálica naranja). El resto,
  en DM Sans. Las dos fuentes están en `src/app/(sitio)/fuentes/` con su licencia OFL y no se precargan.
- Sin etiquetas arriba del título.
- **T3** es el logo del programa (el campo `logo` de Programas). Sin logo va la foto del programa en el
  círculo; sin programa, el ícono de la radio.
- **T4** es el nombre del programa. **T9** lleva solo la fecha y la duración.
- **T10**, Compartir, va en el renglón de T9, a la derecha, y la tarjeta (**T1**) mide 332 px de alto
  en vez de 364 (13/12/2026). El mapa 1 todavía lo muestra en su renglón de antes.
- **S3** es la foto del programa desenfocada. Si el programa no tiene foto, va la imagen de la radio
  (`public/radio/fondo-entrevista.webp`, el Anglo).
- La perilla (**C6 a C11**) es el volumen: al máximo queda como en el diseño. **C13** cambia la
  velocidad: 1×, 1,25×, 1,5× y 2×. **C12** y **C14** saltan 15 segundos.
- El avance (**L2**) es una sola línea sobre el riel (**L1**). El cursor (**L3**) se arrastra, y el riel
  se puede tocar para saltar.
- La sección mide 1240×460 y la consola 508 px de alto: sobresale 24 px arriba, a la derecha y abajo.
  Con menos de 1240 px de contenido todo se achica junto; con menos de 1320 px de pantalla la consola
  termina en el borde del contenido.

## Archivos

- `consola.json`: la geometría aprobada de la consola, en unidades del dibujo.
- `generar.mjs`: arma desde `consola.json` las dos capas fijas (`public/radio/consola-abajo.svg` y
  `public/radio/consola-arriba.svg`) y `src/sitio/componentes/radio/consola/geometria.ts`, con el riel,
  el cursor, el play, la perilla y los botones. Después de tocar `consola.json` o los colores:
  `node design/reproductor-entrevista/generar.mjs`.
- El componente está en `src/sitio/componentes/radio/consola/`.

## Encabezado de la entrevista sin reproductor (14/12/2026)

Aprobado por Maximiliano el 14/12/2026 (bocetos J3 para el celular y W3 para web). Sin reproductor grande:
el reproductor es la barra de abajo, así nunca hay dos reproductores en pantalla, ni de la misma entrevista
ni de dos distintas.

- En el celular y la tablet, una tarjeta blanca con borde fino, como las del listado.
- En web, desde 1024 px, la misma tarjeta pero de vidrio, sobre la foto del programa desenfocada, al ancho
  de la columna de la transcripción; suma Compartir al lado del play. A la par, en la columna de la
  derecha, un cuadrado de publicidad de 300×250 (ubicación "Radio · Cada entrevista · Al lado del título").
- Primero el título, todo parejo: mismo color y misma letra, sin itálica ni naranja.
- Abajo, sin línea que los separe: la foto del programa en un círculo, el nombre del programa y la fecha
  con la duración, y a la derecha el play blanco de las miniaturas (en pausa se pone negro).
- Al tocar el play suena en la barra de abajo, que se ve siempre que algo suena. Si suena
  otra entrevista, la barra muestra esa y la tarjeta conserva su play para cambiar.

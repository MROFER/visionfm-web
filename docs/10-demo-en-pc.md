# La demo en una PC con Windows

Mientras no haya servidor, la demo corre en una PC con Windows y Docker Desktop. La PC no compila el sitio: descarga la imagen que publica GitHub Actions (`ghcr.io/mrofer/visionfm-web:staging`, privada porque lleva adentro el módulo de entradas) y un túnel de Cloudflare la publica en `visionfm-labs-staging.fraybentos.uy`, detrás de Access. Todo está en [`compose.demo.yml`](../compose.demo.yml).

**Cómo queda:** la PC no abre ningún puerto a internet. El sitio sale solo por el túnel y nadie entra sin pasar por Access (la demo no se indexa ni la ve cualquiera, docs/06-revision.md). La demo está en línea mientras la PC esté prendida y con Docker Desktop abierto.

**Reglas de seguridad:** las claves se generan y se escriben solo en la PC, en el archivo `.env` de la carpeta de la demo. Nunca por chat, WhatsApp ni email.

## Qué necesita la PC

| | |
|---|---|
| Sistema | Windows 10 (22H2) u 11, de 64 bits |
| Memoria | 8 GB anda bien; con 4 GB arranca, pero la PC queda lenta mientras corre |
| Disco | unos 10 GB libres |
| Docker Desktop | <https://www.docker.com/products/docker-desktop/>; en la instalación dejar marcado **Use WSL 2** |

Para que Docker no se coma toda la memoria de la PC, antes de abrir Docker Desktop por primera vez pegar esto en PowerShell (le pone un tope de 5 GB; la demo usa bastante menos):

```powershell
Set-Content "$env:USERPROFILE\.wslconfig" "[wsl2]`r`nmemory=5GB" -Encoding ascii
wsl --shutdown
```

En Docker Desktop, **Settings → General → Start Docker Desktop when you sign in**, así la demo vuelve sola si la PC se reinicia. En Windows, **Configuración → Sistema → Inicio/apagado y suspensión → Suspender: Nunca** (enchufada), porque con la PC suspendida la demo se cae.

## 1. Túnel de Cloudflare

En Cloudflare: **Zero Trust → Networks → Tunnels → Create a tunnel → Cloudflared**.

1. Nombre: `visionfm-demo`.
2. En el paso de instalación elegir **Docker**. Cloudflare muestra un comando que termina en `--token` y una clave larga. Esa clave es el **token del túnel**: va solo en el `.env` de la PC (paso 2). No pegarla en ningún otro lado ni correr ese comando.
3. En **Public hostname**: subdominio `visionfm-labs-staging`, dominio `fraybentos.uy`, servicio **HTTP** `app:3000`.
4. En **Access → Applications → Add an application → Self-hosted**, para `visionfm-labs-staging.fraybentos.uy`, con una política que deje entrar solo a los emails de la agencia (y después a los de la radio, para mostrarla).

## 2. Carpeta y claves

Abrir **PowerShell** (botón Inicio, escribir "PowerShell") y pegar esto. Crea la carpeta `C:\visionfm-demo`, baja el archivo de la demo y genera las dos claves al azar en la propia PC:

```powershell
New-Item -ItemType Directory -Force C:\visionfm-demo | Out-Null
Set-Location C:\visionfm-demo
Invoke-WebRequest https://raw.githubusercontent.com/MROFER/visionfm-web/staging/compose.demo.yml -OutFile compose.yml
function Clave { $b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); ($b | ForEach-Object { $_.ToString('x2') }) -join '' }
@(
  "POSTGRES_PASSWORD=$(Clave)"
  "PAYLOAD_SECRET=$(Clave)"
  "TUNNEL_TOKEN="
  "NEXT_PUBLIC_SITE_URL=https://visionfm-labs-staging.fraybentos.uy"
) | Set-Content -Encoding ascii .env
notepad .env
```

Se abre el Bloc de notas: pegar el token del túnel después de `TUNNEL_TOKEN=`, en la misma línea, guardar y cerrar. Las claves no hace falta anotarlas: quedan en ese archivo.

### Permiso para bajar las imágenes (una vez)

Las imágenes del sitio son privadas. La PC las baja con un token de GitHub que solo puede leerlas:

1. En GitHub: foto de perfil → **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token (classic)**.
2. Nombre `demo-pc`, el vencimiento que prefieras y marcar **solo** `read:packages`. **Generate token** y copiarlo.
3. En PowerShell:

```powershell
docker login ghcr.io -u MROFER
```

Cuando pide `Password`, pegar el token (no se ve mientras se pega) y Enter. Tiene que decir `Login Succeeded`. El token queda guardado en Docker Desktop de esta PC: no pegarlo en ningún otro lado. Si vence, se crea otro y se repite el paso 3.

## 3. Levantar la demo

En la misma ventana de PowerShell (o en una nueva, después de `Set-Location C:\visionfm-demo`):

```powershell
docker compose up -d
docker compose ps
```

La primera vez baja las imágenes y tarda un rato según la conexión. Cuando `app` dice `healthy`, el sitio responde en <http://localhost:3000> desde la PC y, a través de Access, en <https://visionfm-labs-staging.fraybentos.uy>. Al arrancar, la app crea las tablas de la base sola.

## 4. Datos de ejemplo (una vez)

Con la demo ya levantada:

```powershell
docker compose run --rm semilla
docker compose up -d --force-recreate app
```

Cada vez descarga la última versión de staging de la semilla, que publica GitHub Actions: la PC no compila nada. Termina con `Datos de ejemplo: … creados`. Si se corre de nuevo no duplica nada y solo suma lo que falte.

El segundo comando reinicia el sitio: el sitio guarda en memoria lo que lee de la base y la semilla no lo renueva, así que sin reiniciar se siguen viendo los datos de antes.

No crea usuarios: la primera cuenta del panel, en `/admin`, es la del Owner y la crea la radio.

## Cargar películas desde una carpeta

Para no cargar película por película: una carpeta `importar` dentro de `C:\visionfm-demo`, con los afiches (JPG) y un `peliculas.json` con los datos de cada una (título, afiche, género, sinopsis, créditos, fecha de estreno si es próxima). Con la demo levantada:

```powershell
docker compose run --rm -v "${PWD}/importar:/importar" semilla node_modules/.bin/payload run src/seed/importar-peliculas.ts
```

Las películas entran como **borradores**: en el panel, **Cinevisión → Películas**, se completa lo que falte (duración, calificación, idiomas, formatos), se publican y se cargan sus funciones. Si se corre de nuevo, las que ya están no se tocan.

## Cambiar solo la programación

Para pasar a la programación de los datos de ejemplo (la grilla real, de lunes a domingo) sin tocar notas, cine, publicidad ni nada de lo cargado en el panel. Con la demo levantada:

```powershell
docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-grilla.ts
docker compose up -d --force-recreate app
```

**Borra todos los programas** y carga los de la grilla. Las entrevistas siguen en su programa si tiene el mismo nombre, o pasan al que les toca en los datos de ejemplo; si alguna queda sin programa, el comando lo avisa y se elige desde el panel. Termina con `Programación: … programas borrados y … cargados.` El segundo comando reinicia el sitio para que muestre la grilla nueva.

## Fotos de los programas

Las placas de cada programa que estaban en el sitio viejo (Escuchar online, pestañas "Fin de semana" y "Lunes a viernes") vienen en `src/seed/fotos-programas`. `pnpm seed` y `cargar-grilla.ts` ya las usan. Para ponerlas en los programas que ya están cargados, sin tocar nada más. Con la demo levantada:

```powershell
docker compose --profile semilla pull semilla
docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-fotos-programas.ts
docker compose up -d --force-recreate app
```

El primer comando baja la semilla nueva: `docker compose pull` solo no la trae, porque va en el perfil `semilla`. Si se corre antes de que GitHub Actions termine de publicarla, da `Cannot find module`. Termina con `Fotos de programas: … puestas, … ya estaban.` y lista los programas sin placa, que siguen con la imagen de ejemplo. Solo reemplaza la imagen de ejemplo: si a un programa ya se le subió una foto desde el panel, no la toca. Las placas van como **Foto** del programa; el **Logo** queda vacío, así el reproductor de entrevistas usa la placa recortada en círculo.

## Quiénes somos

Para poner en la demo el texto de Quiénes somos (la versión corta, en tres partes) y su línea de tiempo, de 2000 a hoy. Con la demo levantada:

```powershell
docker compose --profile semilla pull semilla
docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-quienes-somos.ts
docker compose up -d --force-recreate app
```

Termina con `Quiénes somos: texto y línea de tiempo cargados.` **Reemplaza** el texto de Quiénes somos y la Historia que haya en el panel (**Institucional → Institucional**); Ser parte, Tu música, Publicidad y el kit comercial no se tocan. En una demo nueva no hace falta: los datos de ejemplo ya lo traen.

## Equipo

El equipo real de Visión (los nombres, roles, biografías y columnistas de «Quiénes somos» del sitio viejo) viene en `src/seed/equipo.ts`, junto con quién conduce cada programa. `pnpm seed` ya lo usa en una base nueva. Para cambiar el equipo de ejemplo por el real en la demo:

```powershell
docker compose --profile semilla pull semilla
docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-equipo.ts
docker compose up -d --force-recreate app
```

Termina con `Equipo: … integrantes borrados y … cargados.` **Borra a todos los integrantes** del panel (**Radio → Equipo**) y los vuelve a crear sin fotos, porque el sitio viejo no las tiene: la ficha muestra las iniciales hasta que se suba la foto desde el panel. También pone los conductores de cada programa cargado.

## Datos de contacto

Para poner en la demo los datos reales de la radio: teléfono, WhatsApp, dirección, correo y redes (Instagram, Facebook, YouTube y Spotify). Con la demo levantada:

```powershell
docker compose pull app
docker compose up -d app
docker compose --profile semilla pull semilla
docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-contacto.ts
docker compose up -d --force-recreate app
```

Las dos primeras líneas actualizan la app, que al arrancar suma Spotify a las redes que acepta el sitio. Termina con `Contacto: teléfono, WhatsApp, dirección, correo y redes cargados.` **Reemplaza** esos datos en el panel (**Sistema → Ajustes generales**); el stream, los correos de los formularios y el aviso propio no se tocan. Los datos están en `src/seed/contacto.ts`. En una demo nueva no hace falta: los datos de ejemplo ya los traen.

Para cambiar un dato suelto, mejor desde el panel: al guardar ahí, el sitio lo muestra enseguida. Un cambio hecho directo en la base no se ve hasta que se reinicia la app, porque el sitio guarda los Ajustes en memoria.

## Noticias de prueba

Para ver cómo se ven Noticias y sus páginas con muchas notas: carga 84 noticias inventadas, 14 por sección, con fecha de los días anteriores a las de ejemplo y una foto de color cada una. "Todas" pasa a tener 8 páginas y cada sección 2. Con la demo levantada:

```powershell
docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-noticias.ts
docker compose up -d --force-recreate app
```

Termina con `Noticias de prueba: 84 cargadas.` Si se corre de nuevo no duplica nada. Cada nota dice en el texto que es de prueba. Para sacarlas sin tocar las demás notas:

```powershell
docker compose run --rm semilla node_modules/.bin/payload run src/seed/borrar-noticias.ts
docker compose up -d --force-recreate app
```

`docker compose down -v`, antes de entregar la demo, también las borra.

## Entrevistas de prueba

Para ver cómo queda la página de una entrevista con su transcripción, y para probar el filtro por fechas de Entrevistas: carga 24 entrevistas inventadas, repartidas en los últimos cuatro meses, con el audio de ejemplo y una transcripción de prueba cada una. Las transcripciones ya vienen escritas, así que no se mandan a AssemblyAI ni gastan nada. Con la demo levantada:

```powershell
docker compose run --rm semilla node_modules/.bin/payload run src/seed/cargar-entrevistas.ts
docker compose up -d --force-recreate app
```

Termina con `Entrevistas de prueba: 24 cargadas.` Si se corre de nuevo no duplica nada. Cada una dice en el resumen que es de prueba. Para sacarlas sin tocar las demás entrevistas:

```powershell
docker compose run --rm semilla node_modules/.bin/payload run src/seed/borrar-entrevistas.ts
docker compose up -d --force-recreate app
```

`docker compose down -v`, antes de entregar la demo, también las borra.

## Transcripción de entrevistas con IA

Cada entrevista tiene su página con el audio y lo que se dijo en texto, que es lo que leen los buscadores y los asistentes de IA. El texto lo saca AssemblyAI del audio, en español y separando quién habla: según la página de precios de AssemblyAI en noviembre de 2026, sale entre 15 y 25 centavos de dólar por hora de audio.

La clave la saca la radio en assemblyai.com, con su cuenta, y se pega solo en el `.env` de la demo, nunca por chat ni por mail. En la carpeta de la demo:

```powershell
Invoke-WebRequest https://raw.githubusercontent.com/MROFER/visionfm-web/staging/compose.demo.yml -OutFile compose.yml
Add-Content -Encoding ascii .env "ASSEMBLYAI_API_KEY="
notepad .env
docker compose up -d
```

La primera línea trae el `compose.yml` nuevo, que le pasa la clave al sitio. En el Bloc de notas, pegar la clave después de `ASSEMBLYAI_API_KEY=`, guardar y cerrar.

Desde ahí, al subir el audio de una entrevista nueva se transcribe sola en unos minutos y el texto aparece en el panel, en **Radio → Entrevistas**, campo **Transcripción**. Quien más habla queda con el nombre del entrevistado y el resto con el del programa: conviene revisarlo. Guardar de nuevo o publicar no la vuelve a mandar; si se borra el texto y se cambia el audio, sí.

Para las que ya estaban antes de la clave (las de ejemplo o el archivo de WordPress):

```powershell
docker compose run --rm semilla node_modules/.bin/payload run src/seed/transcribir-entrevistas.ts
```

Dice cuántas mandó y cuántas horas de audio suman. El sitio las transcribe en los minutos siguientes; las que ya tienen texto no se tocan.

## Enlace de la radio en vivo

Los botones de "Escuchar en vivo" tocan el enlace que está en el panel: `/admin` → **Sistema → Ajustes generales → URL del stream**. La semilla deja uno de ejemplo que no suena; hay que cambiarlo por el de la radio:

```
https://emisiones.com.uy:8157/vision
```

Al guardar, el sitio lo toma solo, sin reiniciar. Si un día cambia, el enlace nuevo tiene que ser el audio directo (que suene solo al abrirlo en el navegador) y empezar con `https://`.

## Uso diario

| Para | En `C:\visionfm-demo` |
|---|---|
| Ver si anda | `docker compose ps` |
| Ver qué pasa | `docker compose logs -f app` (Ctrl+C para salir) |
| Pasar a la última versión de staging | `docker compose pull` y después `docker compose up -d` |
| Traer el archivo de la demo actualizado (cuando cambia `compose.demo.yml`) | `Invoke-WebRequest https://raw.githubusercontent.com/MROFER/visionfm-web/staging/compose.demo.yml -OutFile compose.yml` y después `docker compose up -d` |
| Apagarla (los datos quedan) | `docker compose down` |
| Volver a prenderla | `docker compose up -d` |

`docker compose down -v` **borra la base y los archivos subidos**: solo para empezar de cero.

**Antes de entregarle la demo a la radio:** la primera cuenta del panel (el Owner) la creó la agencia para probar. Hay que borrar todo con `docker compose down -v`, levantarla de nuevo y volver a cargar los datos de ejemplo, así la cuenta Owner real la crea la radio.

Cuando haya servidor, esta PC se apaga y la demo pasa allá con el mismo túnel (se cambia el destino en Cloudflare).

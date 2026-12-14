# Permisos, usuarios y publicidad · Visión FM 96.5

Diseño del gestor de permisos, del alta y el ingreso de usuarios, y de la carga de publicidad con ubicaciones. Reemplaza los cuatro roles fijos que había en `04-esquema.md`.

---

## 1. Gestor de permisos

> **Se construye en dos etapas** (decidido el 2026-10-14).
> **Etapa 1, para el lanzamiento:** los 8 roles de fábrica fijos en código, el permiso Noticias → Publicar por persona, secciones permitidas, alta por invitación, ingreso en dos pasos y el registro de actividad completo con copia inmutable.
> **Etapa 2, al mes del lanzamiento:** roles editables desde la grilla, roles nuevos, ajustes propios con motivo, reglas de delegación y transferencia de titularidad. Se ajusta con lo que se vea en el uso real.

### Cómo se organiza

Los permisos se dan por **área** y, dentro de cada área, por **acción**. Las áreas siguen las secciones del sitio, más dos áreas internas.

| Área | Qué incluye |
|---|---|
| **Radio** | Programas, grilla, excepciones de grilla, entrevistas, equipo |
| **Noticias** | Notas, secciones, portada (destacadas) |
| **Cinevisión** | Películas, funciones, carrusel, precios, cómo llegar |
| **Institucional** | Quiénes somos, historia, ser parte, textos legales, mensajes de formularios |
| **Publicidad** | Anuncios, ubicaciones, métricas |
| **Sistema** | Usuarios, roles, ajustes generales, redirecciones, registro de cambios |
| **Entradas** | Módulo de entradas de Cinevisión: salas, precios, ventas, devoluciones y caja ([docs/11](11-modulo-entradas.md)) |
| **Puerta** | Módulo de entradas: validar entradas y la lista de cada función |

| Acción | Qué permite |
|---|---|
| **Ver** | Ver el área en el panel |
| **Crear** | Cargar contenido nuevo |
| **Editar lo propio** | Editar lo que creó uno mismo |
| **Editar todo** | Editar lo de cualquiera |
| **Publicar** | Publicar o programar sin pasar por revisión |
| **Aprobar** | Revisar, aprobar o devolver lo que otros enviaron a revisión |
| **Borrar** | Borrar contenido (no se puede deshacer; queda en el registro) |

En **Noticias** además se puede limitar a ciertas secciones: por ejemplo, un periodista de deportes que solo carga y edita notas de Deportes, o un editor que aprueba solo Policiales.

**"Publica sin revisión"** deja de ser un permiso aparte: es tener **Noticias → Publicar**. Sin ese permiso, el botón que aparece es "Enviar a revisión".

### Roles

Un rol es un conjunto de permisos con nombre. El panel trae estos de fábrica y el Owner o un administrador puede editarlos o crear otros nuevos desde una grilla de casillas (áreas × acciones).

| Rol | Permisos de fábrica |
|---|---|
| **Owner** | Todo. Uno solo, no se puede editar ni borrar. Puede transferir la titularidad a otro usuario. |
| **Administrador** | Todo, salvo tocar al Owner. Gestiona usuarios y roles. |
| **Manager** | Ver, crear, editar todo, publicar y aprobar en Radio, Noticias, Cinevisión, Institucional y Publicidad. Sin acceso a Sistema. |
| **Editor** | Noticias completo (crear, editar todo, publicar, aprobar). Radio: entrevistas. Ve los mensajes de formularios. |
| **Periodista** | Noticias: crear y editar lo propio, sin publicar (envía a revisión). Radio: crear entrevistas. |
| **Colaborador** | Noticias: crear y editar lo propio en las secciones asignadas, sin publicar. Pensado para columnistas externos. |
| **Cinevisión** | Cinevisión completo. |
| **Comercial** | Publicidad completo. Ve los mensajes de "Publicidad". |
| **Boletería** | Entradas: vender en el mostrador y anular una venta propia del día. Puerta: validar entradas. No ve el resto del panel. |
| **Puerta** | Puerta: validar entradas y ver la lista de la función. Nada más. |

Cinevisión y Manager suman Entradas completo salvo borrar, y Puerta. En Entradas nadie borra: una venta se anula o se devuelve. Prender o apagar la venta en general es de Sistema → Editar todo, así que queda para Owner y administradores. Boletería y Puerta no suben archivos.

### Permisos por usuario

Cada usuario tiene **un rol** y, opcionalmente, **ajustes propios** que suman o quitan permisos sobre su rol. Dos usuarios con el mismo rol pueden tener permisos distintos. Ejemplos: un periodista de confianza con Noticias → Publicar activado; dos managers, uno con Publicidad y otro sin ella; un editor que no puede borrar. Todo sin crear roles nuevos.

Para que los ajustes no se desordenen con el tiempo, cada ajuste propio exige un **motivo** y queda marcado en la ficha y en un listado de "Usuarios con ajustes". La práctica recomendada es usar roles y dejar los ajustes como excepción. La ficha del usuario muestra con colores qué viene del rol y qué es ajuste propio.

### Delegación

Las reglas que hacen segura la delegación:

1. **Nadie da lo que no tiene.** Quien gestiona usuarios solo puede asignar roles y permisos que él mismo tiene. Un administrador no puede crear a otro con más poder que el suyo.
2. **Gestionar usuarios es un permiso** (Sistema → Editar todo en Usuarios). El Owner decide a quién se lo da.
3. **Nadie se modifica a sí mismo** el rol ni los permisos.
4. **El Owner es intocable** para todos los demás. Solo él transfiere la titularidad, con confirmación por email.
5. **Todo cambio de permisos queda registrado:** quién, a quién, qué cambió y cuándo (ver Registro de actividad, abajo).

### Registro de actividad

Todo cambio en el panel queda registrado, no solo los de permisos:

| Dato | Ejemplo |
|---|---|
| **Quién** | Luper Orellano (Periodista) |
| **Qué** | Editó la nota "Obras de vivienda en Cerro Norte…": cambió título y bajada |
| **Antes / después** | el valor anterior y el nuevo de cada campo cambiado |
| **Cuándo** | 14/10/2026 09:42 (hora de Montevideo) |
| **Desde dónde** | IP y dispositivo (celular, computadora) |

Se registran: crear, editar, enviar a revisión, aprobar, devolver, publicar, despublicar, programar y borrar en todas las áreas (notas, entrevistas, grilla, películas, funciones, anuncios, ajustes, páginas), además de altas, bajas, cambios de permisos, ingresos al panel e intentos fallidos.

- **Dónde se ve:** "Registro de actividad" en Sistema, con filtros por persona, área, acción y fechas, y exportación a CSV. Cada nota, película o anuncio muestra además su propio historial.
- **Quién lo ve:** quien tenga Sistema → Ver. Nadie lo puede editar ni borrar desde el panel, ni el Owner.
- **Volver atrás:** desde el historial de un contenido se puede restaurar una versión anterior; la restauración también queda registrada.
- **Conservación:** 2 años; después se archiva en R2.
- **Copia inmutable:** cada noche el registro del día se exporta a un bucket de R2 con bloqueo de objetos, donde no se puede modificar ni borrar durante el plazo de conservación, ni siquiera con acceso al servidor. Es lo que lo hace válido como auditoría.
- **Privacidad:** el registro guarda IP y dispositivo del personal. La política de privacidad interna lo informa (Ley 18.331).
- **Sin datos de compradores:** una colección puede pedir en `custom.registroActividad` que no se registre (las butacas reservadas y los avisos de pago, que escribe el sistema por miles) o que de ciertos campos se anote solo que cambiaron, sin el valor (el nombre, el email y el teléfono de quien compra una entrada). Así un pedido de borrado se puede cumplir sin tocar el registro.

### Cómo se aplica

Los permisos se verifican en el servidor en cada pedido, no solo ocultando botones. Un usuario sin permiso no puede hacer la acción ni llamando a la API directamente. Esto se prueba con tests automáticos por rol.

---

## 2. Usuarios: alta, ingreso y seguridad

### Alta por invitación

No hay registro público. Solo alguien con permiso de gestionar usuarios crea cuentas:

1. Carga nombre, email, rol y, si hace falta, ajustes propios o secciones permitidas.
2. El sistema manda una **invitación por email** con un link que vale 48 h.
3. La persona abre el link, elige su contraseña (mínimo 12 caracteres, se rechazan las filtradas conocidas) y entra.
4. Si el link vence, se reenvía la invitación desde la ficha.

### Ingreso

Dos pasos, en este orden:

1. **Cloudflare Access** pide el email y manda un código de un solo uso (o entra con Google). Solo pasan los emails de usuarios activos: al crear o desactivar un usuario, el panel actualiza la lista de Access sola.
2. **Login del panel** con email y contraseña. Tras 5 intentos fallidos la cuenta se bloquea 10 minutos.

El primer paso cumple la función de verificación en dos pasos (2FA) sin que nadie instale una app. Para **Owner y administradores** se exige además ingresar con Google, con la verificación en dos pasos de Google activada, porque el código por email es más débil si alguien accede a la casilla.

### Sesiones y recuperación

- La sesión dura 7 días en el mismo dispositivo.
- "Olvidé mi contraseña" manda un link que vale 1 h.
- Cambiar la contraseña cierra las demás sesiones.
- El usuario ve en su perfil sus sesiones abiertas y puede cerrarlas.

### Bajas

Los usuarios **se desactivan, no se borran**: así sus notas conservan la firma y el historial. Desactivar cierra todas sus sesiones y lo saca de Cloudflare Access al instante.

---

## 3. Publicidad

### Cómo funciona

Se carga **cada anuncio una sola vez** y se elige **en qué ubicaciones aparece**. Un mismo anuncio puede salir en Noticias y en Programación sin duplicarse, y no salir en Institucional.

### Ubicaciones

Son los espacios que tiene el diseño. Desde el 5/11/2026 casi todas las páginas tienen al menos dos: uno arriba, en la zona de primer impacto, y otro al final (lo pidió la radio). El Inicio tiene uno entre cada bloque. Cinevisión sigue con el aviso debajo de la cartelera para no tapar las películas (15/10/2026) y, en web, un segundo espacio entre el carrusel y la cartelera (18/10/2026). La página de cada película no tiene. Cada espacio es una ubicación propia, así se vende y se mide por separado.

| Ubicación | Dónde aparece |
|---|---|
| Inicio | Entre el hero en vivo y Noticias |
| Inicio · Entre Noticias y Cine | Debajo de Noticias |
| Inicio · Entre Cine y Entrevistas | Debajo de Cinevisión |
| Inicio · Antes de Participá | Debajo de Entrevistas |
| Radio · En vivo | Debajo del reproductor |
| Radio · En vivo · Abajo (solo web) | Entre la radio y el pie; en el celular el reproductor es a pantalla completa y no aparece |
| Radio · Programación | Debajo de la banda "Al aire" |
| Radio · Programación · Abajo | Al final de la grilla, antes de "Las voces de Visión" |
| Radio · Entrevistas | Arriba del listado |
| Radio · Cada entrevista · Arriba | Arriba de la entrevista |
| Radio · Cada entrevista · Al lado del título (solo web) | A la par de la tarjeta de la entrevista, en la columna de la derecha: un cuadrado de 300×250 elegido por peso; si no hay, el aviso propio. Necesita la imagen de 300×250. En el celular no aparece (14/12/2026) |
| Radio · Cada entrevista · Costado (solo web) | Entre el reproductor y "Más entrevistas": dos cuadrados de 300×250 de anuncios distintos elegidos por peso, en la columna de la derecha si la entrevista tiene transcripción y, si no, uno al lado del otro; los que faltan muestran el aviso propio. Necesita la imagen de 300×250. En el celular no aparece (6/11/2026) |
| Radio · Cada entrevista · Abajo | Al final de la página |
| Noticias · Listado | Arriba de la destacada |
| Noticias · Listado · Abajo | Entre las páginas y "¿Tenés una noticia?" |
| Noticias · Sección | Arriba del listado de la sección (se puede elegir qué secciones) |
| Noticias · Sección · Abajo | Entre las páginas y "¿Tenés una noticia?" (se puede elegir qué secciones) |
| Noticias · Nota | Arriba del título. En pantallas de 1280 px o más, la tira ocupa el ancho de la nota y el costado juntos (1140 px), con la proporción de la imagen de 970×90 (se puede elegir notas de qué secciones) |
| Noticias · Nota · En el medio | Solo en notas de 6 párrafos o más, después del párrafo de la mitad. Sale de 300×250 si el anuncio tiene esa imagen y, si no, la tira, al ancho del texto en web (se puede elegir notas de qué secciones) |
| Noticias · Nota · Costado (solo web) | En pantallas de 1280 px o más, a la derecha de la nota: dos cuadrados de 300×250, uno abajo del otro, de anuncios distintos elegidos por peso; los que faltan muestran el aviso propio. Necesita la imagen de 300×250. En el celular y la tablet no aparece (se puede elegir notas de qué secciones; 5/11/2026) |
| Noticias · Nota · Al final | Entre el final de la nota y "Seguí leyendo". En pantallas de 1280 px o más, la tira va a lo ancho, como la de arriba (se puede elegir notas de qué secciones) |
| Cinevisión | Debajo de la cartelera, antes de "Próximos estrenos"; en el celular, la tira de 320×100 |
| Cinevisión · Arriba (solo web) | Entre el carrusel y la cartelera; en el celular no aparece |
| Institucional | Arriba del contenido |
| Institucional · Sumarse, Música, Publicidad, Contacto | Arriba del formulario |

### Al cargar un anuncio

1. **Creatividad:** imagen 970×90 (escritorio), imagen 320×100 (celular) y, opcional, imagen 300×250 (para el medio de la nota; obligatoria para el costado de la nota y de la entrevista y para el lado del título de la entrevista), con validación de medidas, y link de destino.
2. **Formato al final de la nota** (solo si va en "Noticias · Nota · Al final"; 5/11/2026):
   - **Tira:** 728×90 en web y 320×100 en el celular.
   - **Cuadrado:** 300×250 en el celular y en web. En web va al lado de otros anuncios cuadrados distintos; cuántos lugares hay (uno, dos o tres) se elige en Ajustes, en "Cuadrados juntos al final de la nota". En una tablet entran dos. Los lugares que no se llenan muestran el aviso propio.
   - **Ancho:** 970×250 en web, con su propia imagen, y 320×100 en el celular.
3. **Dónde:** casillas con las ubicaciones. Atajos: "Todas", "Todo Radio", "Todo Noticias". En Sección y Nota, además, qué secciones (por ejemplo, solo Deportes).
4. **Cuándo:** fecha de inicio y fin.
5. **Peso:** cuántas veces sale en la rotación comparado con los otros anuncios de la misma ubicación (1 = normal, 2 = el doble). Al final de la nota, el peso elige el primero; los otros cuadrados se eligen también por peso entre los que quedan.
6. Guarda: el anuncio entra en rotación en esas ubicaciones durante su vigencia, sin tocar nada más.

### Vista por ubicación

Desde "Ubicaciones" se ve, para cada espacio, qué anuncios rotan hoy y cuáles están programados. Si un espacio queda sin anuncios, muestra el **aviso propio de la radio** ("Anunciá en Visión" con link a Publicidad), así nunca queda un hueco.

### Métricas

Cada anuncio muestra impresiones y clics totales, por ubicación y por día, y se exporta a CSV para enviarle al anunciante.

---

## 4. Impacto en el plan

| Cambio | Horas extra estimadas |
|---|---|
| Roles editables, grilla de permisos, ajustes por usuario, restricción por sección, delegación y registro de cambios | 14–20 h |
| Invitaciones, sincronización con Cloudflare Access, sesiones visibles | 6–8 h |
| Registro de actividad de todo el panel con antes/después, filtros, CSV, historial por contenido y restauración | 6–9 h |
| Ubicaciones, segmentación por sección, peso, aviso propio, métricas por ubicación y CSV | 6–9 h |
| **Total** | **32–46 h** |

El total del proyecto pasa a **270–380 h**.

# Módulo de entradas de Cinevisión

Este documento resume el plan cerrado el 14/11/2026. El plan completo, con las fuentes de Mercado Pago y de las leyes, es el documento **Plan del módulo de cine**: https://claude.ai/artifact/QU6A439rpQJ8iS184noeyx. Si los dos no coinciden, manda el plan.

## 1. Qué es

El módulo es la boletería de Cinevisión dentro del sitio:

- El público elige su butaca y paga con Mercado Pago.
- La boletería vende del mismo mapa de butacas.
- La puerta valida cada entrada con el celular.

Así ninguna butaca se vende dos veces, y el cine ve cuánto vendió cada función.

- **Dónde vive.** Usa la misma base y el mismo panel del sitio, pero está armado como un **plugin de Payload** en un **repo privado aparte**, para poder venderlo e instalarlo en el sitio de otro cine (sección 9). Este repo lo instala como cualquier otra librería.
- **Cómo se prende.** Se construye apagado. El sitio no muestra nada hasta que el cine lo prende desde el panel. El panel no deja prenderlo hasta que esté cargado lo mínimo.
- **Qué queda afuera en esta etapa:**
  - los combos del candy;
  - las cuentas de usuario para el público;
  - el pago en efectivo por Abitab o Red Pagos;
  - la membresía de oyentes;
  - la conexión con un sistema de facturación.
- **Cuándo.** El código puede avanzar antes del lanzamiento con un cobrador simulado. Los pagos reales esperan al sitio en producción y a las revisiones de seguridad.

## 2. Lo decidido

| Tema | Cómo quedó |
|---|---|
| Por dónde se compra | "Comprar +" en `/cinevision` abre la compra rápida: película, día y horario. En la ficha de cada película, cada horario tiene su botón "Comprar" |
| Cobro | Checkout Pro de Mercado Pago, en modo binario y sin efectivo. La entrada se emite solo con el aviso firmado de Mercado Pago, nunca desde la página de regreso |
| Cuenta de Mercado Pago | Es del cine y está a su nombre. Las claves van solo en el `.env` del servidor |
| Butacas | Numeradas. Cada sala tiene su mapa, que se dibuja en el panel y guarda sus versiones |
| Salas y formatos | Hoy hay una sala. El cine suma salas o cambia las que tiene desde el panel. Los formatos y los idiomas pasan a ser una lista del panel, y cada sala dice qué formatos admite |
| Hasta cuándo se vende | La web vende hasta 15 minutos antes de la función. El mostrador sigue vendiendo con la película empezada, hasta que termina |
| Precios | Se cargan como números en pesos enteros, en cada tipo de entrada y por formato (2D, 3D). Una promo es un tipo que se vende solo algunos días. Admiten convenios con código. Al empezar no hay cargo por servicio |
| Qué entradas ofrece cada función | Automáticas: cada tipo en venta con precio en el formato de la función que se vende ese día. En la tarjeta Entradas de la función se pueden elegir a mano, y entonces ofrece solo esas, sin mirar el día (un estreno sin 2x1, una función especial). Un tipo "Solo para funciones especiales" se ofrece únicamente donde se elige y no sale en la lista de precios (decidido el 23/12/2026) |
| Devoluciones | Las compras web siguen la ley de arrepentimiento (Ley 20.531, que cambia el artículo 16 de la Ley 17.250 desde el 1/1/2027): se devuelven hasta que empieza la función, si no pasaron 10 días desde la compra. Las compras más viejas siguen la política del cine, de hasta 4 horas antes. Si se suspende la función, se devuelve todo |
| Email que no llega | La boletería encuentra la compra por el número de operación de Mercado Pago o por el nombre, y reenvía la entrada |
| Librería del QR | `qr`: es gratis, de código abierto y no tiene dependencias. Se instala recién en el PR 6 |
| Puerta | Usa la cámara del teléfono. En la primera versión no hay lector dentro de la página |
| Código | Repo privado aparte (decidido el 14/11/2026) |

## 3. Lo que cambia en lo que ya existe

- **Funciones con entradas vendidas.** Ya no cambian de hora ni de sala, y no se borran: se suspenden o se reprograman, y eso avisa a los compradores.
- **Funciones en general.** Cada función suma su sala, sus entradas (automáticas o elegidas a mano), si vende por la web y si está suspendida. El precio de cada tipo sale del formato y del día de la función. "Copiar semana anterior" también copia la sala.
- **Cartelera.** Además de la hora, el idioma y el formato, le pasa al sitio el id de cada función, para armar el link de compra.
- **Precios de Cinevisión.** Hoy son texto ("$ 300"). Con algún tipo de entrada en venta, el sitio muestra cada uno con su precio en cada formato ("General · 3D  $ 380"), y una promo con sus días, aunque la venta esté apagada. Sin tipos, sigue mostrando el texto de la ficha Cinevisión.
- **Caché.** Las páginas de compra y la de cada entrada van sin caché y sin indexar.
- **Aviso de pago.** Entra por una ruta pública de `/api`, porque `/admin` y `/cms-api` están detrás de Access. Esa ruta acepta solo avisos con la firma correcta.
- **Pie del sitio.** Con la venta prendida lleva el link "Botón de arrepentimiento". Con la venta apagada no aparece.

## 4. Piezas nuevas

| Pieza | Qué guarda |
|---|---|
| Cine | Nombre, dirección y sus salas |
| Sala | Nombre, formatos que admite y el mapa con sus versiones: filas, butacas, pasillos, lugares para silla de ruedas y butacas fuera de servicio |
| Tipo de entrada | General, Menores, Jubilados, 2x1, una promo de miércoles o los que surjan. Trae todo lo que la define: cuántas personas entran, su precio en pesos en cada formato (vacío, no se vende en ese formato), qué días se vende, por qué canal y si pide un código de convenio. El orden se cambia arrastrando |
| Butaca tomada | Una fila por butaca reservada, vendida o bloqueada. Tiene un **índice único (función, butaca)** |
| Orden | La compra: canal, comprador, renglones con el precio del momento, total, estado, pago, devolución y su copia de la película, la fecha y la sala |
| Entrada | Una por butaca, con su código secreto, su estado (válida, usada, devuelta o anulada) y la hora en que ingresó |
| Aviso de pago | Cada aviso de Mercado Pago y el resultado de revisarlo |
| Ajustes de la venta | El interruptor general y los canales, los minutos de reserva, los plazos de venta y de devolución, el tope de butacas por compra, el responsable de los datos y los textos legales |

Reglas:

- **Precio congelado.** El precio queda guardado en la orden.
- **Nada se borra.** Una orden o una entrada se anula o se devuelve, y queda en el historial.
- **Sin compradores en el registro de actividad.** El registro no copia nombre, email ni teléfono, para poder cumplir un pedido de borrado.

## 5. Una butaca, un dueño

Que una butaca no se venda dos veces lo garantiza la base de datos, con el índice único de "butaca tomada":

- **Reservar es escribir.** La butaca se reserva dentro de una transacción. Si otra persona ya tiene una de las butacas, la base rechaza el pedido entero.
- **Reserva de 10 minutos.** Al vencer, la butaca queda libre al instante.
- **El pago la vuelve definitiva.** La orden de pago de Mercado Pago vence junto con la reserva.
- **Pago tardío.** Si el pago llega con la reserva vencida, el sistema retoma las mismas butacas. Si ya tienen otro dueño, devuelve el dinero solo.
- **Web y mostrador.** Los dos pasan por la misma función del servidor.
- **Prueba en cada PR.** Lanza 50 compradores a la vez sobre la misma butaca, contra Postgres real, y exige un solo ganador.

## 6. Cobro con Mercado Pago

El resto del módulo habla con un **cobrador** de cuatro operaciones:

- crear el cobro;
- leer un pago;
- devolver;
- verificar un aviso.

Hay dos cobradores: Mercado Pago, con cuatro llamados directos a su API y sin su librería, y uno **simulado**, que usan las pruebas y el desarrollo.

La entrada se emite solo cuando llega el aviso firmado y la consulta del pago coincide en estado, monto y referencia. Cada minuto, un respaldo consulta las órdenes que esperan pago. Una devolución que rebota por falta de saldo queda pendiente y se reintenta.

## 7. Recorridos

1. **Comprar en la web.**
   1. La persona entra por "Comprar +" o por el horario de la película, y llega al mapa de butacas.
   2. Elige el tipo de entrada y carga sus datos.
   3. Paga en Mercado Pago.
   4. Vuelve al sitio y ve su entrada en "Tu compra".
2. **Vender en el mostrador.** La boletería usa el mismo mapa, en el panel (Cinevisión → Boletería, `/admin/boleteria`), también con la película empezada hasta que termina. Elige las butacas y las entradas se reparten solas (con "+" cambia una General por otro tipo). Cobra como hoy, en efectivo, con su POS o por transferencia, anota el medio y entrega las entradas impresas con su QR. Si se equivocó, anula la venta en el momento y las butacas quedan libres.
3. **Entrar a la sala.**
   1. La puerta escanea el QR con la cámara del teléfono.
   2. La página de la compra marca en verde o en rojo, y la puerta toca "Marcar ingreso".
   3. Si no hay señal, usa la lista de la función.
4. **Devolver.** El comprador devuelve desde el link de su compra o desde el "Botón de arrepentimiento". Fuera de plazo, Cinevisión puede devolver desde el panel, con un motivo.
5. **Suspender o reprogramar una función.**
   - Al suspender, se devuelve todo lo de la web y se avisa por email. Lo del mostrador queda en una lista "a devolver en boletería".
   - Al reprogramar, cada comprador elige entre quedarse con su butaca o pedir la devolución.
6. **Recuperar una entrada.** La boletería busca la compra por número de compra, número de operación, nombre o email, la compara con el comprobante e imprime sus entradas. Reenviarla por email llega con el email de la compra (PR 6).

## 8. Quién puede hacer qué

Se suman las áreas **Entradas** y **Puerta**, y los roles de fábrica **Boletería** y **Puerta**. Todo se valida en el servidor y se prueba por rol.

| Quién | Puede | No puede |
|---|---|---|
| Público | Comprar, ver su compra y devolverla con su link secreto | Ver compras ajenas |
| Puerta | Validar entradas y ver la lista de la función | Vender, devolver ni ver la caja |
| Boletería | Vender en el mostrador, anular una venta propia del día, validar entradas y reenviar una compra web | Devolver compras web ni cambiar precios |
| Cinevisión y Manager | Todo lo del módulo | Prender o apagar la venta en general |
| Owner y administradores | Todo, incluido el interruptor general | |

## 9. Para otros cines

- **Una instalación por cine.** Cada cine tiene su base, su panel y su cuenta de cobro.
- **Sin nada de Visión FM.** El módulo toma la cartelera y el estilo del sitio donde se instala, y no depende de nada propio de Visión FM.
- **Configurable desde el panel:**
  - canales;
  - cines y salas;
  - formatos;
  - tipos de entrada, precios y convenios;
  - plazos;
  - textos;
  - datos del cine;
  - cobro.
- **Puesta en marcha.** El panel muestra la lista de lo que falta antes de dejar prender la venta:
  - el responsable de los datos;
  - una sala con su mapa;
  - los precios;
  - los textos legales;
  - Mercado Pago, si se vende por la web.

## 10. PRs

Todos van a `staging` con el interruptor apagado.

| PR | Qué deja andando |
|---|---|
| 0 · Documentos | Este documento y los cambios en el PRD, los flujos, el esquema y el plan |
| 1 · Base del módulo | El plugin y "Ajustes de la venta" con el interruptor apagado, las áreas y los roles nuevos, y el registro de actividad sin datos de compradores |
| 2 · Salas | Cine, salas, el editor de mapa con versiones y los formatos por sala. Cada función elige su sala |
| 3 · Precios | Los tipos de entrada con su precio en cada formato y sus días. "Copiar semana anterior" copia la sala |
| 4 · Reserva de butacas | El índice único, la reserva de 10 minutos y la ocupación |
| 5 · Elegir butacas y pagar | Las pantallas de compra y las órdenes, con el cobrador simulado |
| 6 · Tu compra | Las entradas, el QR, el PDF, la página "Tu compra" y el email |
| 7 · Mercado Pago | El cobrador real: orden de pago, aviso firmado, consulta y respaldo |
| 8 · Devoluciones | El arrepentimiento, la política del cine, suspender y reprogramar |
| 9 · Boletería | La venta en el mostrador y la recuperación de compras web |
| 10 · Puerta | La validación con el celular y la lista de la función |
| 11 · Ventas y caja | La búsqueda de compras, la caja por función y por día, y el CSV |
| 12 · Compra rápida y puesta en marcha | "Comprar +" y la lista de lo que falta para prender la venta |

Las pantallas para el público llevan boceto antes del código. El PR 7 necesita una dirección pública para el aviso de pago, así que espera al servidor o a una excepción en Access para esa ruta.

## 11. Pendiente de la radio

Nada de esto frena el código con el cobrador simulado. Sí frena el piloto con pagos reales.

- **Del cine:**
  - el plano de la sala;
  - cómo vende hoy la boletería;
  - la puerta y la señal que hay ahí;
  - los precios y las promociones;
  - la cuenta de Mercado Pago;
  - las butacas que se guardan;
  - el tope por compra (propuesto: 8);
  - qué hacen si se corta la luz;
  - un contacto para consultas;
  - el responsable de los datos.
- **Del abogado:**
  - cómo se aplica el arrepentimiento a una entrada con fecha;
  - las condiciones de venta;
  - la cláusula de datos y su inscripción ante la URCDP;
  - los menores en películas para mayores.
- **Del contador:**
  - el comprobante y el proveedor de facturación electrónica;
  - los impuestos;
  - cuánto tiempo se guardan las órdenes.

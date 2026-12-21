# Visión FM

La documentación del proyecto está en [`docs/`](docs/README.md) y el diseño aprobado en [`design/`](design/LEEME.md).

## Skills: solo a pedido

Las skills de [`.claude/skills/`](.claude/skills/FUENTES.md) no se usan por iniciativa propia.

- Una skill corre solo si Maximiliano la nombra en su mensaje, por ejemplo `/impeccable critique del inicio`. Si no la nombra, se sigue con el diseño aprobado y se trabaja como siempre.
- Ninguna skill corre sola ni llama a otra por su cuenta.
- Las de diseño (Impeccable y las de Emil Kowalski) primero muestran la crítica y los bocetos. El código se toca recién con el OK explícito de Maximiliano, y en un PR aparte.
- Las de seguridad y de revisión (Trail of Bits, Cloudflare, `mp-review`, `vercel-react-best-practices`) entregan una lista de hallazgos. Cada arreglo va en su propio PR, con el OK de Maximiliano.
- Impeccable va sin su hook, sin subagentes y sin su lanzador. Cuando Maximiliano pida un rediseño con Impeccable, el primer paso es `/impeccable document`, que escribe `DESIGN.md` a partir del diseño aprobado, para no inventar otro.

## Cambios: primero en localhost:3001

Maximiliano tiene en su PC una copia del sitio en modo desarrollo, en `http://localhost:3001` (carpeta `Desktop\MROFER\Vision FM 96.5\web`, con base y datos de ejemplo propios). Todo cambio del sitio o del panel pasa por ahí antes de llegar a staging.

- El orden es: boceto, OK de Maximiliano, código en una rama, Maximiliano lo ve en localhost:3001, OK de Maximiliano, PR contra staging.
- Ningún PR se mergea sin que Maximiliano lo haya visto antes en localhost:3001.
- Los cambios de un mismo tema se juntan en la rama mientras se definen, y suben en un solo PR cuando el tema está cerrado, no un PR por cada ajuste.
- Nunca se abre el navegador ni ninguna ventana en la PC de Maximiliano: él la está usando. El cambio se deja andando en localhost:3001 en segundo plano y se le pasa el enlace para que lo mire cuando quiera. Para revisar cómo se ve, se usan capturas con un navegador invisible.

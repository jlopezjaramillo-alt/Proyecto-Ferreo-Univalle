# Proyecto universitario · web de presentación

Web interactiva para presentar el proyecto fase por fase. Es HTML, CSS y JavaScript sin dependencias: se abre directamente `index.html` en el navegador.

## Cambiar el contenido

Todo el texto y los datos están en [`js/contenido.js`](js/contenido.js). Cada fase tiene un `tipo` que decide su bloque interactivo:

| tipo | Qué muestra |
| --- | --- |
| `comparar` | Interruptor entre la situación actual y la situación con el proyecto |
| `hallazgos` | Lista desplegable de hallazgos |
| `diagrama` | Piezas de la solución; al pulsar una se ve su detalle |
| `cronologia` | Línea de tiempo que se arrastra semana a semana |
| `grafica` | Barras antes / después con varias métricas |
| `objetivos` | Objetivos cumplidos y siguientes pasos |

Pon `provisional: false` cuando el contenido sea el definitivo para quitar la etiqueta.

## Presentar

Pulsa **P** (o el botón *Presentar*): pantalla completa, una fase por pantalla y flechas para avanzar. **Esc** sale.

## Skills de diseño

En `.claude/skills/` están instaladas `impeccable`, `taste-skill` y `emil-design-eng`.

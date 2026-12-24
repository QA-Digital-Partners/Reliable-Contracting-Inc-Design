# Reliable Contracting Inc.

Responder a la persona en español. El contenido del sitio va en inglés.

## Ramas

- Todo el trabajo se hace y se sube en la rama `last-version`. No crear más ramas.

## Diseño y Astro

- `design/` contiene solo los diseños (HTML, CSS y JS estáticos). Todo diseño nuevo o ajuste de diseño se hace ahí.
- `src/` es el sitio en Astro. Pasar una página de `design/` a Astro **únicamente cuando la persona lo solicite**, y solo la página que pidió. Un cambio en `design/` no se replica en `src/` sin que lo pida.
- Al pasar una página, el resultado debe verse y moverse igual que su diseño. El diseño original se queda en `design/`.
- Los estilos de `src/` van con clases de Tailwind y los tokens de `src/styles/global.css`; CSS aparte solo para animaciones, máscaras y degradados compuestos. `design/` sigue en CSS normal.
- Al agregar un diseño o pasar una página, actualizar la tabla "Estado de las páginas" de `README.md`.

## Páginas de diseño

- Una página por archivo, directamente en `design/` (por ejemplo, `design/about.html`), con rutas relativas a `css/`, `js/` e `img/`. Se ven con `npm run design`.
- `docs/design-system.pdf` es la base visual. Donde difiera de `design/css/site.css`, manda el CSS: recoge ajustes posteriores, como el tamaño y el peso de los títulos.
- Transiciones sutiles, lentas y elegantes; usar `--ease`, `--slow` y `--soft` de `site.css`.
- Botones con `.button` y `.button.secondary`: sin degradados ni esquinas cortadas.
- Tablet y celular conservan el mismo diseño del computador, adaptado a la pantalla.
- Al pedir un ajuste, cambiar solo eso.

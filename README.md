# Reliable Contracting Inc.

Sitio web de Reliable Contracting Inc. El diseño se trabaja primero en HTML, CSS y JavaScript; el sitio final se compila con [Astro](https://astro.build).

## Organización

| Carpeta | Qué contiene |
| --- | --- |
| `design/` | Solo los diseños. Una página HTML por diseño, con `css/`, `js/` e `img/` compartidos. |
| `src/` | El sitio en Astro. Una página entra aquí únicamente cuando se solicita pasarla. |
| `public/` | Archivos que Astro publica sin modificar. |
| `docs/` | Documentos de referencia, como el sistema de diseño en PDF. |

Astro no lee `design/`, así que los diseños nunca se publican con el sitio.

## Estado de las páginas

| Página | Diseño | Astro |
| --- | --- | --- |
| Home | `design/index.html` | `src/pages/index.astro` |

## Ver un diseño

Requiere Node 22.23.4 o superior.

```sh
npm install
npm run design   # diseños en http://localhost:5173
```

También se puede abrir `design/index.html` con doble clic, pero así el navegador bloquea el brillo de la placa en la sección de contacto.

## Trabajar con Astro

```sh
npm run dev      # sitio en http://localhost:4321
npm run build    # compila en dist/
npm run preview  # muestra lo compilado
```

### Dentro de `src/`

| Ruta | Qué contiene |
| --- | --- |
| `pages/` | Una página por archivo. |
| `layouts/Layout.astro` | Base de todas las páginas: ya incluye el header y el footer. |
| `components/` | Piezas reutilizables: `Header`, `Footer`, `Button`, `Arrow` y `FollowCircle`. |
| `components/home/` | Las secciones del Home. |
| `data/site.ts` | Teléfono, correo y enlaces que comparten el header y el footer. |
| `styles/global.css` | Configuración de Tailwind: colores, letra, tamaños y transiciones del diseño. |
| `styles/` (los demás) | Solo lo que no se lee bien en clases: animaciones guiadas por el scroll, máscaras y degradados compuestos. |
| `scripts/` | Animaciones e interacción, un archivo por componente o sección. |
| `assets/img/` | Imágenes del sitio. |

Los estilos usan [Tailwind](https://tailwindcss.com) en las clases de cada componente. Los colores y medidas propios están en `styles/global.css`: `bg-yellow`, `text-ink`, `px-(--gutter)`, `duration-(--slow)`, `ease-luxe`. Los puntos de cambio son `sm` (641 px), `nav` (961), `lg` (1025) y `xl` (1180); `max-sm` llega hasta 640.

Una página nueva usa el mismo header y footer así; `current` marca en amarillo su lugar en el menú (`home`, `services`, `about` o `contact`):

```astro
---
import Layout from '../layouts/Layout.astro';
---

<Layout title="About Us" description="..." current="about">
  <!-- contenido -->
</Layout>
```

Cuando exista cada página interna, basta con cambiar su enlace en `data/site.ts` para que se actualicen el header y el footer.

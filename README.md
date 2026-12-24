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
| Home | `design/index.html` | Sin pasar |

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

Todavía no hay páginas en `src/pages/`, por lo que `npm run build` termina bien pero genera un sitio vacío.

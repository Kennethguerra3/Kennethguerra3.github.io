# kennethguerra3.github.io

Portafolio de Kenneth Guerra, analista de Business Intelligence e inteligencia comercial en Lima. Se publica con GitHub Pages en https://kennethguerra3.github.io.

GitHub Pages compila el sitio con Jekyll al subir cambios a `main`; no hay que instalar nada.

## Cómo agregar un caso de Power BI

1. Copia `PLANTILLA-CASO.md` en `_casos/` con un nombre corto, por ejemplo `_casos/ventas-retail.md`.
2. Pon la portada y el video en `media/casos/ventas-retail/`.
3. Si el tablero está publicado en la web, pega su enlace en `embed`. La página del caso lo mostrará interactivo, con un botón de pantalla completa, y dejará el video como alternativa. Si la página del informe no es 16:9 o tiene varias páginas, indica `proporcion` y `paginas`.
4. Sube el cambio. El caso aparece en la sección "Casos de Power BI" y tiene su propia página en `/casos/ventas-retail/`.

Para ocultar un caso sin borrarlo, agrega `published: false` en su encabezado.

## Estructura

- `index.html`: portada con los casos, servicios, productos, stack y contacto.
- `_casos/`: un archivo por caso.
- `_layouts/` e `_includes/`: plantillas de las páginas y piezas reutilizables.
- `404.html`: página de error.
- `media/inicio/`: el clip de la portada, grabado del tablero de sismos.
- `styles.css` y `main.js`: estilos (paleta de marca, tema claro y oscuro), videos, pantalla completa de los tableros y visor de imágenes.

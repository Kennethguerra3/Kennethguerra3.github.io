# kennethguerra3.github.io

Portafolio de Kenneth Guerra, analista de Business Intelligence e inteligencia comercial en Lima. Se publica con GitHub Pages en https://kennethguerra3.github.io.

GitHub Pages compila el sitio con Jekyll al subir cambios a `main`; no hay que instalar nada.

## Cómo agregar un caso de Power BI

1. Copia `PLANTILLA-CASO.md` en `_casos/` con un nombre corto, por ejemplo `_casos/ventas-retail.md`.
2. Pon la portada y el video en `media/casos/ventas-retail/`.
3. Si el tablero está publicado en la web, pega su enlace en `embed`. La página del caso lo mostrará interactivo, con un botón de pantalla completa, y dejará el video como alternativa. Si la página del informe no es 16:9 o tiene varias páginas, indica `proporcion` y `paginas`.
4. Sube el cambio. El caso aparece en la sección de casos y tiene su propia página en `/casos/ventas-retail/`.

Para ocultar un caso sin borrarlo, agrega `published: false` en su encabezado.

## Estructura

- `index.html`: la portada y sus secciones.
- `_casos/`: un archivo por caso.
- `_data/productos.yml`, `_data/stack.yml` y `_data/testimonios.yml`: productos, herramientas y citas. Para cambiar esas secciones se edita solo el dato.
- `_layouts/` e `_includes/`: plantillas de las páginas y piezas reutilizables.
- `404.html`: página de error.
- `styles.css` y `main.js`: estilos, tema claro y oscuro, videos, pantalla completa de los tableros y visor de imágenes.
- `sismos.js` y `media/inicio/sismos.bin`: el mapa 3D del caso de riesgos y sus datos (25 949 sismos del catálogo del tablero, hasta el 13/12/2026). No se actualizan solos. `media/inicio/sismos.jpg` es la imagen fija para navegadores sin WebGL.
- `portada.js`, `media/inicio/portada.json` e `_includes/portada-mapa.html`: el mapa de sismos de la portada, con su línea de tiempo, filtro y notas. Se carga después de la página; si falla, queda el dibujo fijo. Los datos son un resumen de `sismos.bin` por celda y año (813 celdas con sismos, unos 30 KB comprimidos).
- `_herramientas/sismos_portada.py`: vuelve a generar `portada.json`. Córrelo cada vez que cambie `sismos.bin`: `python _herramientas/sismos_portada.py`. Jekyll no publica esa carpeta.
- `_includes/whatsapp.html`: botón flotante. El número está en `_config.yml` (`whatsapp`, con código de país y sin signos); si se borra esa línea, el botón no aparece.
- `_includes/mapa-sismos.html` y `_includes/mapa-comercios.html`: mapas de puntos ya generados; no se editan a mano. El de comercios es ilustrativo: cada punto vale 1 000.
- `fuentes/`: Geist y Geist Mono, con su licencia.

## Datos por completar

Los huecos marcados entre corchetes se ven solo al trabajar en local y nunca se publican:

- Impacto de cada caso: agrega `impacto` en su archivo de `_casos/`. Mientras falte, en "Resultado" solo se publica la prueba técnica (`prueba`).
- Foto: guarda `img/kenneth.jpg` (vertical 4:5, 960 × 1200 px) y, para que cargue rápido, sus versiones `kenneth-960` y `kenneth-480` en `.avif` y `.webp`. Mientras falte, "Sobre mí" se publica sin foto.
- Testimonios: agrégalos en `_data/testimonios.yml`, con permiso de quien los dijo. Con la lista vacía, la sección no aparece.

## Diseño

- Los colores están al inicio de `styles.css`, cada uno con su versión clara y oscura. La base es `#170F49`; el cian se usa en los gráficos y el naranja, en la acción principal y en los datos que hay que mirar.
- El sitio sigue el tema del sistema hasta que la persona elige otro con el botón del encabezado.
- El movimiento al bajar es solo CSS. Si el navegador no lo admite o la persona pide menos movimiento, todo se ve completo y quieto.
- Una imagen con versiones `-<ancho>.avif` o `-<ancho>.webp` en su misma carpeta las usa sola.
- Los enlaces a CSS y JavaScript llevan la fecha de publicación (`?v=`) para que el navegador no mezcle una página nueva con estilos guardados. Cualquier archivo nuevo debe llevarla.

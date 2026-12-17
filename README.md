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

- `index.html` y `en/index.html`: el inicio en español y en inglés. Las dos usan `_includes/inicio.html`; solo cambia el idioma.
- `_data/textos.yml`: los textos del inicio en los dos idiomas. Si cambias uno, cambia su traducción.
- `_data/sectores.json`: qué dice la portada en cada sector: entrada, cifra, dibujo, botón y orden de los casos. Las cifras por sector son de ejemplo y así lo dice la página. `/?sector=mineria` abre la portada en ese sector.
- `_data/hoja.json`: los datos de ejemplo de "Del desorden al tablero", que suman 12 140.
- `_data/diagnostico.json`: preguntas, puntos, niveles y "Lo primero que haría yo". El mensaje de WhatsApp se arma en `inicio.js` con los textos en español; Claude Duet lo lee, así que sus etiquetas y su orden (`DIAG v2`) no se cambian.
- `inicio.js`: sectores, secuencia y diagnóstico. Solo se carga en el inicio.
- `_casos/`: un archivo por caso. `_layouts/caso.html` les da a todos la misma estructura: ficha, contexto, problema, solución, resultado, comprobación, cómo lo construí, límites y un cierre. Lo que esté vacío no se muestra.
- `khipu.html`, `_data/khipu.yml` y `khipu.js`: la página del modelo Khipu, en `/khipu/`, con sus datos, la animación de los nudos y la lista de espera. "Míralo escribir", "Cómo lo mido" y "Ficha técnica" salen solas cuando `_data/khipu.yml` tiene `ejemplos`, `pruebas` y `ficha`. El inicio solo muestra su tarjeta en Productos.
- `_data/productos.yml`, `_data/stack.yml`, `_data/testimonios.yml`, `_data/clientes.yml`, `_data/formatos.yml`, `_data/preguntas.yml` y `_data/trayectoria.yml`: productos, herramientas, citas, logos, plazo y precio de los formatos de trabajo, preguntas frecuentes y años de la línea de tiempo. Testimonios, logos y preguntas salen solo en español.
- `_includes/asistente.html`: lanzador del asistente con IA, apagado (`asistente: false` en `_config.yml`). Lo que falta para encenderlo está en `docs/asistente.md`.
- `_includes/datos-buscadores.html` y `llms.txt`: resumen del sitio para buscadores y asistentes de IA. Salen de los mismos datos que la página.
- `_includes/flotantes.html`: el botón "volver arriba" y, en celular, la barra con "Agendar 30 minutos".
- `_includes/icono-estado.html` y `_includes/transcripcion.html`: el ícono que acompaña a cada color de estado y la descripción escrita de cada video.
- `docs/`: eventos que se miden, cómo activar Plausible, enlaces con UTM y especificación del asistente y de la lista de espera de Khipu. No se publica.
- `_layouts/` e `_includes/`: plantillas de las páginas y piezas reutilizables.
- `404.html`: página de error.
- `styles.css` y `main.js`: estilos, tema claro y oscuro, videos, pantalla completa de los tableros y visor de imágenes.
- `sismos.js` y `media/inicio/sismos.bin`: el mapa 3D del caso de riesgos y sus datos (25 949 sismos del catálogo del tablero, hasta el 13/12/2026). No se actualizan solos. `media/inicio/sismos.jpg` es la imagen fija para navegadores sin WebGL.
- `_includes/mapa-comercios.html` y `_data/comercios.yml`: el mapa de la portada, un punto por cada 1 000 comercios. Los datos los escribe `_herramientas/comercios_mapa.py`; no se editan a mano.
- `mapa-sismos.js`, `media/inicio/portada.json` e `_includes/panel-sismos.html`: el mapa de sismos del caso de riesgos, con su línea de tiempo, filtro y notas. Sale en la tarjeta del inicio y en la página del caso, que lo pide con `mapa_sismos: true`. Se carga al acercarse; si falla, queda el dibujo fijo. Los datos son un resumen de `sismos.bin` por celda y año (813 celdas con sismos, unos 30 KB comprimidos).
- `_herramientas/sismos_portada.py`: vuelve a generar `portada.json`. Córrelo cada vez que cambie `sismos.bin`: `python _herramientas/sismos_portada.py`. Jekyll no publica esa carpeta.
- `_includes/whatsapp.html`: botón flotante. El número está en `_config.yml` (`whatsapp`, con código de país y sin signos); si se borra esa línea, el botón no aparece.
- `_includes/mapa-sismos.html`: el dibujo fijo del mapa de sismos, ya generado; no se edita a mano.
- `_includes/logo.html`: el logo del encabezado y del pie, que toma los colores del tema. En `media/marca/` están los archivos sueltos: `logo.svg` para fondo claro, `logo-oscuro.svg` para fondo oscuro, `logo-negro.svg` y `logo-blanco.svg` de un solo color.
- `favicon.svg` (cambia con el tema del navegador), `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` y `site.webmanifest`: íconos de pestaña y de celular. Si cambian, sube el `?v=` de `_includes/head.html`.
- `media/og.png`: imagen que sale al compartir el enlace, 1200 × 630 px.
- `fuentes/`: Geist y Geist Mono, con su licencia.

## Datos por completar

Los huecos marcados entre corchetes se ven solo al trabajar en local y nunca se publican:

- Comercios por departamento: prepara un CSV con las columnas `departamento,cantidad` y corre `python _herramientas/comercios_mapa.py comercios.csv`. Mientras falte, los puntos se reparten por igual en todo el país y la nota de cada departamento no muestra cantidad.
- Khipu: ejemplos de cada versión, puntuaciones y ficha técnica en `_data/khipu.yml`, y la dirección de la lista de espera en `lista_espera_url` de `_config.yml` (`docs/lista-de-espera.md`).
- Ficha de cada caso: `duracion` y `usuarios` en su archivo de `_casos/`.
- Impacto de cada caso: agrega `impacto` en su archivo de `_casos/`. Con él, la tarjeta dice "Resultado" y la página del caso abre esa sección; mientras falte, la tarjeta dice "Comprobación" y muestra `prueba`.
- Foto: guarda `img/kenneth.jpg` (vertical 4:5, 960 × 1200 px) y, para que cargue rápido, sus versiones `kenneth-960` y `kenneth-480` en `.avif` y `.webp`. Mientras falte, "Sobre mí" muestra solo el texto.
- Testimonios: agrégalos en `_data/testimonios.yml`, con permiso de quien los dijo. Con la lista vacía, la sección no aparece.
- Logos de clientes: agrégalos en `_data/clientes.yml`. Solo se publican los que llevan `permiso: true`.
- Plazo y precio de cada formato de trabajo: campos `plazo` y `desde` de `_data/formatos.yml`. Vacíos, no se muestran.
- Preguntas frecuentes: en `_data/preguntas.yml`, corrige cada respuesta y borra su línea `validar`. Las que llevan `espera: true` no se publican hasta borrar esa línea.
- Medición: pon la dirección del script de Plausible en `plausible` de `_config.yml`. Los pasos están en `docs/medicion.md`.

## Diseño

- Los colores están al inicio de `styles.css`, cada uno con su versión clara y oscura. La base es `#170F49`; el cian se usa en los gráficos y el naranja, en la acción principal y en los datos que hay que mirar.
- El sitio sigue el tema del sistema hasta que la persona elige otro con el botón del encabezado.
- Los gráficos se dibujan una vez al entrar en pantalla: `main.js` les pone la clase `.is-repite` y la animación está en `styles.css`. Los videos y el mapa de sismos arrancan con la mitad a la vista y se pausan al salir. Las animaciones son automáticas para todos, sin botón que las apague; solo los videos tienen el suyo.
- Una imagen con versiones `-<ancho>.avif` o `-<ancho>.webp` en su misma carpeta las usa sola.
- Los enlaces a CSS y JavaScript llevan la fecha de publicación (`?v=`) para que el navegador no mezcle una página nueva con estilos guardados. Cualquier archivo nuevo debe llevarla.

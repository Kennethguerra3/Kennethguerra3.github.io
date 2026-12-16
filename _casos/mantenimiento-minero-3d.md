---
title: Mantenimiento minero en 3D
orden: 1
sector: Minería
resumen: Un visual propio de Power BI que recorre en 3D la flota, la planta concentradora y las bombas de mina con los mismos datos y reglas DAX del tablero, y simula qué equipo pasa a crítico.
prueba: Comparé 150 componentes, 148 puntos de medición y 11 bombas con el modelo, sin diferencias.
problema: El tablero de mantenimiento tenía los indicadores, pero no dejaba ver la operación de un vistazo, con cada equipo en su lugar y en qué condición está.
construi: Un visual propio de Power BI que recorre en 3D la flota, la planta y las bombas de mina, con los mismos datos y reglas del tablero. También simula qué equipo pasaría a crítico.
bucle: /media/casos/mantenimiento-minero-3d/bucle.mp4
bucle_titulo: flota minera en 3D dentro de Power BI
bucle_descripcion: La cámara recorre una flota de perforadoras y un cargador en 3D, se acerca a un equipo y se abre su ficha con la vida útil del componente.
inicio:
  es:
    problema: El tablero tenía los indicadores, pero no mostraba cada equipo en su lugar ni en qué condición estaba.
    construi: Un visual propio de Power BI que recorre en 3D la flota, la planta y las bombas, y simula qué equipo pasaría a crítico.
    prueba: 150 componentes, 148 puntos de medición y 11 bombas comparados con el modelo, sin diferencias.
  en:
    titulo: Mine maintenance in 3D
    problema: The dashboard had the metrics, but it didn’t show each machine in its place or what condition it was in.
    construi: A custom Power BI visual that tours the fleet, the plant and the pumps in 3D, and simulates which machine would turn critical.
    prueba: 150 components, 148 measuring points and 11 pumps checked against the model, with no differences.
    bucle_titulo: mining fleet in 3D inside Power BI
    bucle_descripcion: The camera moves along a 3D fleet of drill rigs and a loader, gets close to one machine and opens its card with the component’s remaining life.
herramientas: [Power BI, DAX, JavaScript, TypeScript, three.js]
portada: /media/casos/mantenimiento-minero-3d/portada.jpg
video: /media/casos/mantenimiento-minero-3d/demo.mp4
video_portada: /media/casos/mantenimiento-minero-3d/video.jpg
embed: "https://app.powerbi.com/view?r=eyJrIjoiOWY1NDY1ZjQtYjlkNS00YjVjLThkOTItYTU2MWFiZTRhYzFjIiwidCI6IjJhZTA0YzQ4LTVjMmQtNGU1Yy04YWFhLTNjZjU0ZGQ5NDIzOSIsImMiOjR9&pageName=e3a4b5c6d7e8f9a0b1c2"
tapa: /media/casos/mantenimiento-minero-3d/tablero
proporcion: 1.698
leyenda: La simulación 3D publicada en Power BI, con la flota, la planta y las bombas de mina.
cita: Lo difícil no fue el 3D, sino lograr que dijera exactamente lo mismo que el tablero.
pasos:
  - titulo: Preparé los datos en DAX.
    texto: Cinco medidas entregan las filas de cada tabla en JSON, ya filtradas por la página.
  - titulo: Pasé a JavaScript cada regla del tablero.
    texto: Vida útil por horómetro, límites de vibración por punto y tolerancias de vibración, temperatura y caudal de las bombas.
  - titulo: Armé las escenas con three.js.
    texto: Con figuras simples, sin cargar archivos de modelos 3D.
  - titulo: Lo empaqueté como visual de Power BI.
    texto: Con las herramientas oficiales de Microsoft, en un marco aislado y sin conexión a internet.
  - titulo: Lo comparé con el modelo.
    texto: Registro por registro, hasta confirmar que no había diferencias.
---

Le di una tercera dimensión a un tablero de Power BI de indicadores de mantenimiento minero. No es un render ni un video animado: es un visual que vive dentro del reporte, lee los mismos datos del modelo semántico con los filtros de la página y aplica las mismas reglas DAX.

## Qué puede hacer quien lo usa

Recorrer en 3D la flota trackless, la planta concentradora y las bombas de mina. Cada equipo aparece en su lugar con el color de su condición y, con un clic, abre su ficha con lecturas, límites y último diagnóstico.

Desde el panel prueba qué pasaría si cambian las horas de operación o la vibración, sin tocar los datos reales. Se maneja con mouse, teclado o pantalla táctil, y si filtras la página o actualizas el reporte, la escena se vuelve a armar con los datos nuevos.

## Por qué un visual propio

Power BI no trae un visual que dibuje escenas en 3D. HTML Content muestra HTML, pero no ejecuta JavaScript, y Deneb dibuja gráficos en 2D sin three.js. Por eso construí un visual con las herramientas oficiales de Microsoft. No pide permisos especiales ni se conecta a internet: el código, las imágenes y los estilos van dentro del paquete.

También existe como un archivo HTML suelto, con una copia fija de los datos, para abrirlo fuera de Power BI.

## Por qué importa que coincida con el reporte

Si la escena y el reporte dicen cosas distintas, nadie confía en ninguno de los dos. Por eso copié las reglas del DAX del tablero y comparé registro por registro lo que entrega cada medida con los datos de la escena: 150 componentes, 148 puntos de medición, 84 filas de resumen y 11 bombas, sin diferencias.

El reporte sigue siendo el lugar del análisis. La escena es otra forma de entregar el mismo modelo a quien necesita ver la operación de un vistazo.

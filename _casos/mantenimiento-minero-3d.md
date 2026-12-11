---
title: Mantenimiento minero en 3D
orden: 1
sector: Minería
resumen: Un visual propio de Power BI que recorre en 3D la flota, la planta concentradora y las bombas de mina con los mismos datos y reglas DAX del tablero, y simula qué equipo pasa a crítico.
herramientas: [Power BI, DAX, JavaScript, TypeScript, three.js]
portada: /media/casos/mantenimiento-minero-3d/portada.jpg
video: /media/casos/mantenimiento-minero-3d/demo.mp4
embed: "https://app.powerbi.com/view?r=eyJrIjoiOWY1NDY1ZjQtYjlkNS00YjVjLThkOTItYTU2MWFiZTRhYzFjIiwidCI6IjJhZTA0YzQ4LTVjMmQtNGU1Yy04YWFhLTNjZjU0ZGQ5NDIzOSIsImMiOjR9&pageName=e3a4b5c6d7e8f9a0b1c2"
leyenda: La simulación 3D publicada en Power BI, con la flota, la planta y las bombas de mina.
cita: Lo difícil no fue el 3D, sino lograr que dijera exactamente lo mismo que el tablero. Si un color no coincide con la regla del negocio, la visual pierde la confianza del usuario.
escenas:
  - titulo: Planta concentradora
    imagen: /media/casos/mantenimiento-minero-3d/escena-planta.jpg
    alt: Escena 3D de la planta con sus cuatro áreas unidas por tuberías y un panel que compara la condición actual y la simulada de los equipos.
    texto: 72 equipos en chancado, molienda, flotación y espesamiento. Subes la vibración de −30 % a +100 % y la escena recalcula la condición de cada punto con sus límites; los equipos que cambian destellan.
  - titulo: Flota trackless
    imagen: /media/casos/mantenimiento-minero-3d/escena-flota.jpg
    alt: Escena 3D de un equipo de la flota con sus componentes coloreados según la vida útil restante y una línea de tiempo de un año.
    texto: Jumbos y scoops con la vida útil de cada componente. Avanzas los días hasta un año o cambias las horas de operación, y las piezas cambian de color al vencer.
  - titulo: Bombas de mina
    imagen: /media/casos/mantenimiento-minero-3d/escena-mina.jpg
    alt: Escena 3D de las estaciones de bombeo, los winches de los piques y los ventiladores, con controles de límites de tolerancia.
    texto: Bombas con vibración, temperatura y caudal, más winches y ventiladores. Mueves los límites de tolerancia y un anillo rojo marca las bombas que quedan fuera.
pasos:
  - titulo: Preparé los datos en DAX.
    texto: Cinco medidas entregan las filas de cada tabla en JSON, ya filtradas por la página.
  - titulo: Pasé a JavaScript cada regla del tablero.
    texto: Vida útil por horómetro, límites de vibración por punto y tolerancias de vibración, temperatura y caudal de las bombas.
  - titulo: Armé las escenas con three.js.
    texto: Con figuras simples, sin cargar archivos de modelos 3D.
  - titulo: Lo empaqueté como visual de Power BI.
    texto: Con las herramientas oficiales de Microsoft, en un marco aislado y sin conexión a internet.
  - titulo: La comparé con el modelo.
    texto: Registro por registro, hasta confirmar que no había diferencias.
---

Le di una tercera dimensión a un tablero de Power BI de indicadores de mantenimiento minero. No es un render ni un video animado: es un visual que vive dentro del reporte, lee los mismos datos del modelo semántico con los filtros de la página y aplica las mismas reglas DAX.

## Qué puede hacer quien la usa

Recorrer en 3D la flota trackless, la planta concentradora y las bombas de mina. Cada equipo aparece en su lugar con el color de su condición y, con un clic, abre su ficha con lecturas, límites y último diagnóstico.

Desde el panel prueba qué pasaría si cambian las horas de operación o la vibración, sin tocar los datos reales. Se maneja con mouse, teclado o pantalla táctil, y si filtras la página o actualizas el reporte, la escena se vuelve a armar con los datos nuevos.

## Por qué un visual propio

Power BI no trae un visual que dibuje escenas en 3D. HTML Content muestra HTML, pero no ejecuta JavaScript, y Deneb dibuja gráficos en 2D sin three.js. Por eso construí un visual con las herramientas oficiales de Microsoft. No pide permisos especiales ni se conecta a internet: el código, las imágenes y los estilos van dentro del paquete.

También existe como un archivo HTML suelto, con una copia fija de los datos, para abrirlo fuera de Power BI.

## Por qué importa que coincida con el reporte

Si un color no coincide con la regla del negocio, la visual pierde la confianza del usuario. Por eso las reglas se copiaron del DAX del tablero y comparé registro por registro lo que entrega cada medida con los datos de la escena: 150 componentes, 148 puntos de medición, 84 filas de resumen y 11 bombas, sin diferencias.

El reporte sigue siendo el lugar del análisis. La escena es otra forma de entregar el mismo modelo a quien necesita ver la operación de un vistazo.

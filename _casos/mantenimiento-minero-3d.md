---
title: Mantenimiento minero en 3D
orden: 1
sector: Minería
resumen: Una escena 3D de la mina y la planta concentradora que lee el mismo modelo de Power BI y aplica sus reglas DAX, para ver de un vistazo qué equipo pasa a crítico.
herramientas: [Power BI, DAX, JavaScript, three.js]
portada: /media/casos/mantenimiento-minero-3d/portada.jpg
video: /media/casos/mantenimiento-minero-3d/demo.mp4
embed: "https://app.powerbi.com/view?r=eyJrIjoiOWY1NDY1ZjQtYjlkNS00YjVjLThkOTItYTU2MWFiZTRhYzFjIiwidCI6IjJhZTA0YzQ4LTVjMmQtNGU1Yy04YWFhLTNjZjU0ZGQ5NDIzOSIsImMiOjR9"
leyenda: Simulación 3D sobre el modelo de Power BI. Cada equipo toma el color que le da la regla DAX del reporte.
cita: Lo difícil no fue el 3D, sino lograr que dijera exactamente lo mismo que el tablero. Si un color no coincide con la regla del negocio, la visual pierde la confianza del usuario.
pasos:
  - titulo: Exporté los datos
    texto: del modelo semántico de Power BI.
  - titulo: Pasé a JavaScript cada regla
    texto: "del tablero: vida restante de los componentes y límites de vibración, temperatura y caudal de las bombas."
  - titulo: Armé la escena con three.js
    texto: en un solo archivo HTML, sin servidor y sin instalar nada.
  - titulo: La comparé con el modelo
    texto: hasta que cada equipo mostró el mismo color que en el reporte.
---

Le di una tercera dimensión a un dashboard de Power BI de mantenimiento minero. No es un render ni un video animado: es una escena 3D que lee los mismos datos del modelo semántico y aplica las mismas reglas DAX del reporte.

## Qué puede hacer quien la usa

Mueves un control, sumas horas a la flota o subes la vibración de una bomba, y ves al instante qué equipo pasa a crítico. La escena recorre la mina y la planta concentradora (chancado, molienda, flotación y espesamiento) y marca cada equipo con su condición.

## Por qué importa que coincida con el reporte

Si un color no coincide con la regla del negocio, la visual pierde la confianza del usuario. Por eso cada regla del tablero se pasó tal cual y se comparó equipo por equipo contra el modelo.

El reporte sigue siendo el lugar del análisis. La escena es otra forma de entregar el mismo modelo a quien necesita ver la operación de un vistazo.

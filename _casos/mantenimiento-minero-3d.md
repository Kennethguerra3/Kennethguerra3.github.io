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
tapa_alt: Simulación 3D dentro de Power BI. Cuatro perforadoras y un cargador en fila, con sus componentes pintados según la vida útil que les queda, y una línea de tiempo debajo.
leyenda: La simulación 3D publicada en Power BI, con la flota, la planta y las bombas de mina.
# Ficha. Duración y usuarios: escríbelos cuando los confirmes; vacíos no se muestran.
tipo: Proyecto para un cliente de minería
rol: Todo el visual, de los datos en DAX a las escenas en 3D
duracion:
usuarios:
# Resultado: qué cambió en el negocio. Vacío no se muestra.
impacto:
contexto:
  - Un tablero de Power BI ya reunía los indicadores de mantenimiento de la flota, la planta concentradora y las bombas de mina.
  - El tablero sigue siendo el lugar del análisis. Faltaba una forma de entregar lo mismo a quien necesita ver la operación de un vistazo.
problema_texto:
  - Los indicadores no dejaban ver la operación de un vistazo, con cada equipo en su lugar y en qué condición está.
  - Power BI no trae un visual que dibuje escenas en 3D. HTML Content muestra HTML, pero no ejecuta JavaScript, y Deneb dibuja gráficos en 2D.
solucion:
  - Construí un visual propio que vive dentro del reporte. No es un render ni un video animado. Lee los mismos datos del modelo, con los filtros de la página, y aplica las mismas reglas DAX.
  - Cada equipo aparece en su lugar con el color de su condición. Con un clic abre su ficha, con lecturas, límites y último diagnóstico.
  - Desde el panel se prueba qué pasaría si cambian las horas de operación o la vibración, sin tocar los datos reales. Se maneja con mouse, teclado o pantalla táctil.
bucle_transcripcion:
  - texto: La cámara muestra cuatro perforadoras y un cargador en 3D, cada uno en su espacio.
  - texto: Se acerca a una perforadora y abre la ficha de un componente, con su vida útil ya vencida.
  - texto: El panel lista los próximos cambios. Al elegir otro equipo, la cuenta de componentes vencidos baja a cero.
video_transcripcion:
  - { t: "0:00", texto: "Título. Power BI en 3D, mismos datos, mismas reglas, otra forma de ver el mantenimiento." }
  - { t: "0:06", texto: "La flota en 3D dentro de Power BI. La cámara la recorre desde el suelo y desde arriba, con una línea de tiempo y la cuenta de componentes vencidos." }
  - { t: "0:24", texto: "Un clic en una perforadora abre la ficha de un componente, con horas trabajadas, vida útil y fecha de cambio." }
  - { t: "0:30", texto: "La planta concentradora, con chancado, molienda, flotación y espesamiento. Un rótulo en cada área resume la condición de sus equipos." }
  - { t: "0:54", texto: "La cámara baja entre los equipos. Una luz y un aro en el piso marcan la condición de cada uno." }
  - { t: "1:12", texto: "La mina, con los ventiladores y después las bombas agrupadas por línea." }
  - { t: "1:30", texto: "Cierre. Mismo modelo, mismas reglas, otra forma de verlo." }
estados:
  - nombre: Vida restante del componente
    lista:
      - { icono: bien, estado: Más de 50 %, detalle: "Verde" }
      - { icono: medio, estado: De 20 a 50 %, detalle: "Amarillo" }
      - { icono: alerta, estado: De 0 a 20 %, detalle: "Naranja" }
      - { icono: critico, estado: Vencido, detalle: "Rojo" }
      - { icono: nada, estado: Sin vida útil, detalle: "Gris" }
  - nombre: Condición del equipo
    lista:
      - { icono: bien, estado: Normal, detalle: "Verde" }
      - { icono: medio, estado: Tolerable, detalle: "Amarillo" }
      - { icono: alerta, estado: Precaución, detalle: "Naranja" }
      - { icono: critico, estado: Crítico, detalle: "Rojo" }
      - { icono: fuera, estado: Inoperativo, detalle: "Gris" }
      - { icono: nada, estado: No monitoreado o sin dato, detalle: "Gris" }
tabla:
  titulo: Las escenas, en una tabla
  texto: Lo mismo que muestra el 3D, para quien prefiere leerlo.
  columnas: [Escena, Qué se ve, Qué decide el color, Qué trae la ficha]
  filas:
    - [Flota, "Perforadoras y un cargador, cada uno en su espacio", "La vida útil que le queda a cada componente, según su horómetro", "Horas trabajadas, vida útil y fecha de cambio"]
    - [Planta concentradora, "Los equipos por área, de chancado a espesamiento", "La vibración de cada punto frente a su límite", "Lecturas, límites y último diagnóstico"]
    - [Mina, "Las bombas por línea, junto a los ventiladores", "Vibración, temperatura y caudal de las bombas frente a su tolerancia", "Lecturas, límites y último diagnóstico"]
comprobacion:
  texto:
    - Si la escena y el reporte dicen cosas distintas, nadie confía en ninguno de los dos.
    - Por eso copié las reglas del DAX del tablero y comparé, registro por registro, lo que entrega cada medida con los datos de la escena. No hubo diferencias.
  datos:
    - { cifra: "150", que: componentes }
    - { cifra: "148", que: puntos de medición }
    - { cifra: "84", que: filas de resumen }
    - { cifra: "11", que: bombas }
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
limites:
  - La escena no reemplaza al reporte. Es otra forma de entregar el mismo modelo a quien necesita ver la operación de un vistazo.
  - Los equipos están armados con figuras simples. Se reconocen, pero no son réplicas exactas de cada máquina.
  - Solo sabe lo que entrega el modelo. No se conecta a internet ni pide permisos especiales, porque el código, las imágenes y los estilos van dentro del paquete.
  - La simulación responde qué pasaría si cambian las horas o la vibración. No es un pronóstico de fallas.
  - También existe como un archivo HTML suelto, para abrirlo fuera de Power BI, pero con una copia fija de los datos.
---

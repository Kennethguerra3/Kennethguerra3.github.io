---
title: Riesgos del Perú en 3D
orden: 2
sector: Riesgos y clima
resumen: ¿Dónde tembló? ¿Cuánto se calentó el mar? ¿Dónde hay alerta de lluvia o más dengue? Un solo tablero de Power BI lo responde sobre un mapa 3D del Perú, con la fuente y la fecha de los datos a la vista.
prueba: Más de 25 900 sismos desde 1960, 47 medidas en DAX y cuatro actualizaciones programadas al día.
problema: La información de riesgos del Perú está repartida. Los sismos en el IGP, la lluvia en el SENAMHI, el dengue en el MINSA y la temperatura del mar en la NOAA.
construi: Un solo tablero de Power BI sobre un mapa 3D. Muestra la fuente y la fecha de cada dato, y avisa cuando una fuente falla.
bucle: /media/casos/riesgos-peru-3d/bucle.mp4
bucle_titulo: sismos del Perú desde 1960
bucle_descripcion: Mapa 3D del Perú donde aparecen, año por año desde 1960, los sismos registrados. Se concentran a lo largo de la costa, junto a la fosa Perú-Chile.
mapa_sismos: true
escena3d: true
inicio:
  es:
    problema: Sismos, lluvias, dengue y temperatura del mar, cada uno en una institución distinta.
    construi: Un solo tablero sobre un mapa 3D, con la fuente y la fecha de cada dato.
    prueba: Más de 25 900 sismos desde 1960 y cuatro actualizaciones programadas al día.
  en:
    titulo: Peru’s natural hazards in 3D
    problema: Earthquakes, rainfall, dengue and sea temperature, each held by a different agency.
    construi: One dashboard on a 3D map, with the source and date of every figure.
    prueba: Over 25,900 earthquakes since 1960 and four scheduled refreshes a day.
    bucle_titulo: earthquakes in Peru since 1960
    bucle_descripcion: 3D map of Peru where recorded earthquakes appear year by year since 1960. They cluster along the coast, next to the Peru-Chile trench.
herramientas: [Power BI, DAX, Power Query, Python, PostgreSQL, TypeScript, three.js]
portada: /media/casos/riesgos-peru-3d/portada.jpg
embed: "https://app.powerbi.com/view?r=eyJrIjoiZTdhZTY2ZWEtNzVjYy00YTQ3LTg3NjktZmQ0ZjRhYzUzMDBlIiwidCI6IjJhZTA0YzQ4LTVjMmQtNGU1Yy04YWFhLTNjZjU0ZGQ5NDIzOSIsImMiOjR9"
tapa: /media/casos/riesgos-peru-3d/tablero
paginas: 4
leyenda: El tablero publicado en Power BI, con sus cuatro páginas (Sismos, El Niño, Lluvias y dengue, y Salud de fuentes).
cita: Un sismo no se puede predecir. Por eso el tablero habla de probabilidades y deja claro qué es un dato medido, qué es un cálculo y qué es un esquema.
escenas:
  - titulo: Pronóstico de sismos
    imagen: /media/casos/riesgos-peru-3d/pronostico.jpg
    alto: 768
    alt: Mapa 3D del Perú pintado por la probabilidad de un sismo de magnitud 6 o más en un año, con la lista de departamentos a la izquierda y los próximos siete días a la derecha.
    texto: Eliges la fuerza y el plazo, y el mapa muestra la probabilidad de cada departamento. A un lado están los próximos siete días y la comparación con los sismos que sí ocurrieron.
  - titulo: El Niño
    imagen: /media/casos/riesgos-peru-3d/el-nino.jpg
    alto: 768
    alt: Mar frente al Perú coloreado por temperatura, junto al mapa del país y la serie mensual del índice costero El Niño desde 1950.
    texto: La temperatura del mar y del aire sobre el mapa, y el índice costero mes a mes desde 1950 para comparar con otros eventos.
  - titulo: Lluvias
    imagen: /media/casos/riesgos-peru-3d/lluvias.jpg
    alto: 768
    alt: Mapa del Perú con los distritos en aviso rojo y naranja del SENAMHI, nubes sobre las provincias y columnas de lluvia pronosticada.
    texto: Qué distritos tienen un aviso vigente del SENAMHI y cómo avanza el pronóstico de lluvia hora por hora.
  - titulo: Dengue
    imagen: /media/casos/riesgos-peru-3d/dengue.jpg
    alto: 768
    alt: Mapa del Perú con una columna por departamento según sus casos de dengue.
    texto: Los casos del último corte del MINSA. La altura de cada columna muestra dónde se concentran, y puedes bajar hasta el distrito.
  - titulo: Salud de fuentes
    imagen: /media/casos/riesgos-peru-3d/salud-de-fuentes.jpg
    alto: 768
    alt: Las fuentes de datos como una sala de servidores conectada a una base central, con luces verdes, ámbar y rojas según su estado.
    texto: Cada fuente es un servidor. Verde si el dato está al día, ámbar si se atrasó y rojo si falta o dio error.
pasos:
  - titulo: Reuní las fuentes con Python.
    texto: Un proceso en la nube descarga los datos del IGP, USGS, NOAA, SENAMHI, MINSA y otras fuentes, los limpia y registra si cada una respondió.
  - titulo: Los guardé en una sola base.
    texto: PostgreSQL, con una API de solo lectura que alimenta el tablero.
  - titulo: Modelé los datos en Power BI.
    texto: Con Power Query y 47 medidas en DAX.
  - titulo: Programé el mapa en 3D.
    texto: Un visual propio con three.js, que va del país completo al distrito.
  - titulo: Puse a prueba el pronóstico.
    texto: Lo comparé con sismos pasados y dejé fuera las variables que no lo mejoraban.
  - titulo: Automaticé la actualización.
    texto: El informe está programado para actualizarse cuatro veces al día desde la nube.
---

En el Perú, la información de riesgos existe, pero está repartida. Los sismos están en el IGP, los avisos de lluvia en el SENAMHI, los casos de dengue en el MINSA y la temperatura del mar en la NOAA. Cada fuente tiene su página, su formato y su horario.

Junté todo en un tablero de Power BI que se recorre como un mapa. Giras, te acercas, eliges tu departamento, provincia o distrito y ves qué pasó, qué está pasando y qué se puede esperar.

## Más de 60 años de sismos, en movimiento

El tablero reúne más de 25 900 sismos registrados desde 1960. Con un botón los ves aparecer día a día o año por año, justo donde ocurrieron, y puedes filtrar por magnitud o quedarte solo con tu zona.

## Un pronóstico que no promete de más

Nadie puede decir el día ni el lugar exactos de un sismo. Lo que sí se puede calcular es la probabilidad, y eso muestra el tablero: qué tan posible es según la fuerza, el plazo y el departamento. Después pone el cálculo a prueba y lo compara con lo que de verdad pasó en los últimos 30 días.

También probé si la Luna, las mareas, El Niño o la actividad solar mejoraban el resultado. No lo mejoraron, así que no están.

## Cuando un dato falla, se ve

Un tablero que esconde sus errores es peor que no tener tablero. Aquí cada fuente muestra si está al día, atrasada o caída. Y lo que es solo un esquema, como las flechas de los vientos, lleva el aviso de que no es un dato medido.

## Qué tiene que ver con tu empresa

Cambia los sismos por pedidos, los distritos por zonas de venta y las instituciones por tus sistemas. El problema es el mismo: datos en varios lugares y un equipo que necesita verlos juntos, al día y en el mapa.

*Información referencial. No reemplaza las alertas oficiales del IGP, el SENAMHI ni el INDECI. Las capturas son del 15 de diciembre de 2026; el tablero muestra los datos más recientes.*

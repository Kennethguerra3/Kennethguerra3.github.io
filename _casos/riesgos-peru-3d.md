---
title: Riesgos del Perú en 3D
orden: 2
sector: Riesgos y clima
resumen: ¿Dónde tembló? ¿Cuánto se calentó el mar? ¿Dónde hay alerta de lluvia o más dengue? Un solo dashboard de Power BI lo responde sobre un mapa 3D del Perú, con la fuente y la fecha de los datos a la vista.
prueba: Más de 25 900 sismos desde 1960, 47 medidas en DAX y cuatro actualizaciones programadas al día.
problema: La información de riesgos del Perú está repartida. Los sismos en el IGP, la lluvia en el SENAMHI, el dengue en el MINSA y la temperatura del mar en la NOAA.
construi: Un solo dashboard de Power BI sobre un mapa 3D. Muestra la fuente y la fecha de cada dato, y avisa cuando una fuente falla.
bucle: /media/casos/riesgos-peru-3d/bucle.mp4
bucle_titulo: sismos del Perú desde 1960
bucle_descripcion: Mapa 3D del Perú donde aparecen, año por año desde 1960, los sismos registrados. Se concentran a lo largo de la costa, junto a la fosa Perú-Chile.
mapa_sismos: true
escena3d: true
inicio:
  es:
    problema: Sismos, lluvias, dengue y temperatura del mar, cada uno en una institución distinta.
    construi: Un solo dashboard sobre un mapa 3D, con la fuente y la fecha de cada dato.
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
# El dashboard se carga solo al acercarse a esa parte de la página
carga_sola: true
tapa_alt: Página de sismos del dashboard. Mapa 3D del Perú con los sismos de los últimos 12 meses en verde, amarillo y rojo según su magnitud, la fosa frente a la costa y filtros por departamento, provincia y distrito.
leyenda: El dashboard publicado en Power BI, con sus cuatro páginas (Sismos, El Niño, Lluvias y dengue, y Salud de fuentes).
cita: Un sismo no se puede predecir. Por eso el dashboard habla de probabilidades y deja claro qué es un dato medido, qué es un cálculo y qué es un esquema.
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
    texto: Cada fuente es un servidor, con una luz que dice si su dato está al día, atrasado o caído.
pasos:
  - titulo: Reuní las fuentes con Python.
    texto: Un proceso en la nube descarga los datos del IGP, USGS, NOAA, SENAMHI, MINSA y otras fuentes, los limpia y registra si cada una respondió.
  - titulo: Los guardé en una sola base.
    texto: PostgreSQL, con una API de solo lectura que alimenta el dashboard.
  - titulo: Modelé los datos en Power BI.
    texto: Con Power Query y 47 medidas en DAX.
  - titulo: Programé el mapa en 3D.
    texto: Un visual propio con three.js, que va del país completo al distrito.
  - titulo: Puse a prueba el pronóstico.
    texto: Lo comparé con sismos pasados y dejé fuera las variables que no lo mejoraban.
  - titulo: Automaticé la actualización.
    texto: El informe está programado para actualizarse cuatro veces al día desde la nube.
# Ficha. Duración y usuarios: escríbelos cuando los confirmes; vacíos no se muestran.
tipo: Proyecto propio con datos públicos
rol: Todo el proyecto, de las fuentes de datos al mapa en 3D
duracion:
usuarios:
# Resultado: qué cambió en el negocio. Vacío no se muestra.
impacto:
contexto:
  - En el Perú, la información de riesgos existe, pero está repartida. Los sismos están en el IGP, los avisos de lluvia en el SENAMHI, los casos de dengue en el MINSA y la temperatura del mar en la NOAA.
problema_texto:
  - Cada fuente tiene su página, su formato y su horario. Para saber qué pasa en un departamento hay que entrar a todas.
  - A muchas empresas les ocurre igual. Cambia los sismos por pedidos, los distritos por zonas de venta y las instituciones por tus sistemas.
solucion:
  - Junté todo en un dashboard de Power BI que se recorre como un mapa. Giras, te acercas, eliges tu departamento, provincia o distrito y ves qué pasó, qué está pasando y qué se puede esperar.
  - Reúne más de 25 900 sismos registrados desde 1960. Con un botón los ves aparecer día a día o año por año, justo donde ocurrieron.
  - Cada fuente muestra si está al día, atrasada o caída. Un dashboard que esconde sus errores es peor que no tener dashboard.
bucle_transcripcion:
  - texto: Un mapa 3D del Perú gira despacio mientras aparecen los sismos, año por año desde 1960.
  - texto: Cada sismo fuerte deja un aro blanco, más ancho cuanto mayor es su magnitud.
  - texto: Los puntos se acumulan a lo largo de la costa, junto a la fosa Perú-Chile, dibujada en rojo.
estados:
  - nombre: Salud de cada fuente
    lista:
      - { icono: bien, estado: Al día, detalle: "Verde" }
      - { icono: medio, estado: Atrasada, detalle: "Ámbar" }
      - { icono: critico, estado: Falta el dato o dio error, detalle: "Rojo" }
  - nombre: Magnitud de cada sismo
    lista:
      - { icono: bien, estado: "Menos de 4,5", detalle: "Verde" }
      - { icono: medio, estado: "De 4,5 a menos de 6", detalle: "Amarillo" }
      - { icono: critico, estado: 6 o más, detalle: "Rojo" }
# Calculada de media/inicio/sismos.bin (25 949 sismos, hasta el 13/12/2026). El último tramo no es una década completa.
tabla:
  titulo: Los sismos, década por década
  texto: Son los mismos datos del mapa. El total sube porque hoy se registran más sismos pequeños. Los de magnitud 6 o más van de 32 a 60 por tramo.
  cifras: true
  columnas: [Años, Sismos, De 6 o más, De 7 o más, El mayor]
  filas:
    - ["1960 a 1969", "1 002", "51", "9", "8,0 en 1966"]
    - ["1970 a 1979", "1 126", "34", "5", "7,8 en 1970"]
    - ["1980 a 1989", "1 853", "33", "1", "7,0 en 1988"]
    - ["1990 a 1999", "4 596", "60", "6", "7,7 en 1996"]
    - ["2000 a 2009", "4 528", "55", "5", "8,4 en 2001"]
    - ["2010 a 2019", "7 965", "51", "9", "8,0 en 2019"]
    - ["2020 a 2026", "4 879", "32", "5", "7,5 en 2021"]
# Precisión del pronóstico: peru-riesgo-3d, web/docs/ANALISIS_PRECISION_PRONOSTICO.md, secciones 5 y 6 (sismos principales, sin réplicas)
comprobacion:
  texto:
    - El dashboard calcula qué tan posible es un sismo según la fuerza, el plazo y el departamento. Para saber si sirve, lo puse a anticipar años que no conocía y lo comparé con los sismos que sí ocurrieron.
    - También probé si la Luna, las mareas, El Niño o la actividad solar mejoraban el resultado. No lo mejoraron, así que no están.
  datos:
    - { cifra: "53 %", que: "de los sismos de magnitud 5 o más de 2005 a 2018 cayó en el 10 % del mapa que el cálculo marcó como más probable" }
    - { cifra: "50 %", que: "en la misma prueba, con los sismos de 2019 a 2026" }
    - { cifra: "16 de 25", que: "departamentos tuvieron una cantidad de sismos dentro del rango previsto, de 2005 a 2018" }
limites:
  - Esto no predice cuándo ni dónde ocurrirá un sismo. Nadie puede decir el día ni el lugar exactos.
  - El cálculo ubica mejor dónde que cuántos. De 2005 a 2018 esperaba 524 sismos de magnitud 5 o más, sin contar réplicas, y ocurrieron 684.
  - Lo que es solo un esquema, como las flechas de los vientos, lleva en el dashboard el aviso de que no es un dato medido.
  - Es información referencial. No reemplaza las alertas oficiales del IGP, el SENAMHI ni el INDECI.
  - Las capturas son de diciembre de 2026. El dashboard muestra los datos más recientes.
---

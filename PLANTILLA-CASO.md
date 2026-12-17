---
# Copia este archivo en _casos/ con un nombre corto en minúsculas y guiones,
# por ejemplo _casos/ventas-retail.md. Ese nombre será la dirección del caso:
# https://kennethguerra3.github.io/casos/ventas-retail/
#
# Las imágenes y el video van en media/casos/<nombre-del-caso>/.
# Para ocultar un caso sin borrarlo, agrega: published: false

title: Nombre del caso
orden: 2                      # posición en la lista; el 1 sale primero en la portada
sector: Retail
resumen: Una o dos frases sobre qué resolvía el tablero y para quién.
prueba: Una cifra o un hecho comprobado del caso, en una frase. Sale como "Comprobación" mientras no haya impacto.
# impacto: Opcional. Qué cambió en el negocio (tiempo ahorrado, decisión que habilitó o error evitado). Con él, la tarjeta dice "Resultado".
problema: Qué pasaba antes, en una o dos frases.
construi: Qué hiciste, en una o dos frases.
# Opcional. Video corto sin sonido para la tarjeta del caso, de 960 × 540 px y menos de 1,5 MB.
# Junto a bucle.mp4 va su imagen fija, bucle-960.webp. Sin video se usa la portada.
bucle: /media/casos/nombre-del-caso/bucle.mp4
bucle_titulo: Nombre corto del video; lo lee el botón de reproducir y pausar
bucle_descripcion: Qué se ve en el video, para quien no lo ve.
herramientas: [Power BI, DAX, Power Query, SQL Server]
portada: /media/casos/nombre-del-caso/portada.jpg     # captura 16:9, unos 1600 px de ancho
video: /media/casos/nombre-del-caso/demo.mp4          # opcional
video_portada: /media/casos/nombre-del-caso/video.jpg  # opcional; si falta, el video usa la portada
embed: ""                     # enlace "Publicar en la web" de Power BI (https://app.powerbi.com/view?r=...)
# demo: /media/casos/nombre-del-caso/demo.html  # en lugar de embed: una página propia del sitio con datos de muestra. Úsala cuando el reporte del cliente no se pueda publicar; pide tapa con sus tres imágenes (-1366, -683 y -movil)
tapa: ""                      # opcional; captura del tablero que se ve antes de abrirlo, sin "-1366.webp" ni "-683.webp" (los dos anchos). Si falta, usa la portada
proporcion: 1.7778            # ancho ÷ alto de la página del informe; 1.7778 es 16:9
paginas: 1                    # páginas visibles del informe; con 2 o más aparece el botón "Cambiar de página"
# carga_sola: true            # opcional; el tablero se carga al acercarse, sin pulsar "Abrir el tablero"
tapa_alt: Qué se ve en la captura del tablero, para quien no la ve.
leyenda: Qué se ve en el tablero o en el video.
video_leyenda: Qué muestra el video, si el caso lleva tablero y video.
cita: Opcional. Una frase sobre lo más difícil o lo que más valoró el cliente.

# Ficha. Lo que quede vacío no se muestra.
tipo: Proyecto propio con datos públicos   # o "Proyecto para un cliente de <sector>"
rol: Qué parte hiciste tú
duracion:
usuarios:

# La página del caso sigue este orden. Escribe entre comillas lo que lleve dos puntos o, dentro de llaves { }, una coma.
contexto:
  - Cómo se trabajaba antes.
problema_texto:
  - Qué costaba, qué no se veía o qué se decidía a ciegas.
solucion:
  - Qué hiciste y qué puede hacer ahora quien lo usa.
# Resultado: está arriba, en "impacto". Vacío, la sección no sale.
bucle_transcripcion:          # qué pasa en el video corto
  - texto: Qué se ve primero.
video_transcripcion:          # obligatorio si hay "video"; "t" es el minuto
  - { t: "0:00", texto: "Qué se ve al inicio." }
# Opcional. Qué significa cada color. Íconos: bien, medio, alerta, critico, fuera, nada
estados:
  - nombre: Qué se mide
    lista:
      - { icono: bien, estado: "Al día", detalle: "Verde" }
# Opcional. Lo mismo que muestra un gráfico o un 3D, en una tabla. Con cifras: true alinea los números a la derecha.
tabla:
  titulo: Nombre de la tabla
  texto: De dónde sale.
  columnas: [Años, Cantidad]
  filas:
    - ["2025", "0"]
# Cómo comprobaste que está bien. Solo cifras reales.
comprobacion:
  texto:
    - Contra qué lo comparaste.
  datos:
    - { cifra: "0", que: "qué cuenta esa cifra" }
limites:
  - Qué no hace o qué hay que saber antes de usarlo.

# Opcional. Capturas de 1366 × 712 px en media/casos/<nombre>/, sin logos ni nombres del cliente.
# La primera va a todo el ancho y las demás en pares.
escenas:
  - titulo: Nombre de la pantalla
    imagen: /media/casos/<nombre>/pantalla-1.jpg
    alto: 712                 # opcional; pon 768 si la captura es 16:9
    alt: Qué se ve en la imagen, para quien no la ve.
    texto: Qué muestra y qué puede hacer quien la usa.
pasos:
  - titulo: Primer paso.
    texto: En qué consistió.
  - titulo: Segundo paso.
    texto: En qué consistió.
---

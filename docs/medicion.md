# Medición del sitio

El sitio usa Plausible porque no guarda cookies ni pide un aviso de consentimiento. Está apagado: mientras `plausible:` esté vacío en `_config.yml`, no se carga ningún script y no se mide nada.

Esta carpeta no se publica con el sitio.

## Cómo activarlo

1. Crea la cuenta en plausible.io y agrega el sitio `kennethguerra3.github.io`. La prueba dura 30 días y después es de pago.
2. Plausible entrega un fragmento con una dirección como `https://plausible.io/js/pa-XXXXX.js`. Copia solo esa dirección en `_config.yml`:

   ```yaml
   plausible: https://plausible.io/js/pa-XXXXX.js
   ```

3. En Plausible, entra a la configuración del sitio y crea un objetivo (Goal) de tipo evento por cada nombre de la tabla siguiente, escrito igual. Sin el objetivo, el evento no aparece en el panel.
4. Publica el cambio, abre el sitio y prueba un botón. El evento debe verse en el panel a los pocos segundos.

Los detalles de cada evento (por ejemplo, qué botón se usó) son propiedades personalizadas. Plausible las muestra en su plan Business. Con un plan menor se ve cuántas veces ocurrió el evento, sin el detalle.

## Eventos

| Evento | Cuándo se envía | Detalles |
|---|---|---|
| `click_agendar` | Al pulsar un botón que abre la agenda | `lugar`: `encabezado`, `portada`, `proceso`, `contacto`, `cierre`, `barra` o `asistente` |
| `selector_sector` | Al elegir un sector en la portada | `sector`: `todos`, `mineria`, `fmcg`, `retail` o `distribucion` |
| `servicio_quiero_esto` | Al pulsar "Quiero esto" en un servicio, que lleva al diagnóstico | `servicio` y `nombre` |
| `formato_me_interesa` | Al pulsar "Me interesa" en un formato de trabajo, que lleva al diagnóstico | `formato` y `nombre` |
| `click_whatsapp` | Al pulsar el botón de WhatsApp del cierre o de la página de Khipu | `lugar`: `cierre` o `khipu` |
| `diag_start` | Con la primera respuesta del diagnóstico | Ninguno |
| `diag_step_1` a `diag_step_10` | Al completar cada paso. Si la persona vuelve atrás y cambia su respuesta, se envía otra vez | Ninguno |
| `diag_complete` | Al ver el resultado | Ninguno |
| `diag_book` | La primera vez que se abre la agenda desde el resultado | Ninguno |
| `diag_send_whatsapp` | Al pulsar "Enviar mi diagnóstico por WhatsApp" | `necesito`: `integral`, `puntual`, `mantener`, `aplicacion` o `no_se` |
| `lista_espera` | Al guardarse un correo en la lista de espera de Khipu. El correo no se envía a Plausible | `origen`: `khipu` |
| `khipu_github` | Al pulsar "Ver el código en GitHub" en la página de Khipu | Ninguno |
| `abrir_caso` | Al pulsar "Ver el caso", "Caso anterior" o "Siguiente caso" | `caso`: título del caso |
| `play_mapa` | Al pulsar Reproducir o Repetir en un mapa | `mapa`: `sismos` o `comercios` |

Para leer bien los datos:

- `diag_book` y `click_agendar` indican que se abrió la agenda, no que se reservó. Las reservas se ven en Resumlo.
- `diag_send_whatsapp` indica que se abrió la conversación; no confirma que la persona envió el mensaje.
- Para saber en qué pregunta se va la gente, compara `diag_step_1` con los siguientes y con `diag_complete`.
- `play_mapa` no cuenta las pausas ni el arranque automático.
- Ningún evento lleva datos personales. De las respuestas del diagnóstico solo se mide `necesito`, sin nombre ni empresa.
- Plausible activa por defecto, en los sitios nuevos, el registro de clics en enlaces externos. El enlace de WhatsApp del diagnóstico lleva las respuestas en su dirección, así que `inicio.js` no deja que ese clic llegue a la analítica. No quites ese bloqueo: la página promete que las respuestas no se guardan.

## Cómo agregar un evento

Agrega `data-evento` al enlace o botón. Los demás atributos `data-` se envían como detalles:

```html
<a href="/archivo.pdf" data-evento="bajar_pdf" data-lugar="contacto">Bajar el PDF</a>
```

Después crea el objetivo con el mismo nombre en Plausible y súmalo a la tabla de este archivo.

## Enlaces con UTM

Usa estos enlaces en tus perfiles. Plausible lee los parámetros UTM sin configurar nada.

| Dónde va | Enlace |
|---|---|
| LinkedIn, sitio web del perfil | `https://kennethguerra3.github.io/?utm_source=linkedin&utm_medium=perfil` |
| LinkedIn, publicaciones | `https://kennethguerra3.github.io/?utm_source=linkedin&utm_medium=publicacion&utm_campaign=TEMA` |
| Resumlo | `https://kennethguerra3.github.io/?utm_source=resumlo&utm_medium=perfil` |
| GitHub, sitio web del perfil y README | `https://kennethguerra3.github.io/?utm_source=github&utm_medium=perfil` |

Cambia `TEMA` por una palabra corta en minúsculas y sin tildes, por ejemplo `riesgos-peru`. Para enlazar un caso, pon los mismos parámetros al final de su dirección:

`https://kennethguerra3.github.io/casos/riesgos-peru-3d/?utm_source=linkedin&utm_medium=publicacion&utm_campaign=riesgos-peru`

Para abrir la portada en un sector, agrega `sector`. Sirve para campañas dirigidas a un rubro:

`https://kennethguerra3.github.io/?sector=mineria&utm_source=linkedin&utm_medium=publicacion&utm_campaign=TEMA`

Los valores son `mineria`, `fmcg`, `retail` y `distribucion`. Para llevar directo al diagnóstico, termina la dirección en `#contacto`. La versión en inglés está en `/en/` y acepta los mismos parámetros.

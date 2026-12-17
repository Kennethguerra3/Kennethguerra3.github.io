# Lista de espera de Khipu

El cierre de `/khipu/` tiene un formulario que pide el correo. Está apagado: mientras `lista_espera_url:` esté vacío en `_config.yml`, la página ofrece WhatsApp en su lugar y no guarda nada.

Esta carpeta no se publica con el sitio.

## Cómo activarlo

1. Publica el servicio que recibe los correos.
2. Pon su dirección en `_config.yml`:

   ```yaml
   lista_espera_url: https://direccion-del-servicio/lista
   ```

3. Publica el cambio, envía un correo de prueba y comprueba que llegó.

## Qué envía la página

Un `POST` de tipo `application/x-www-form-urlencoded` con tres campos:

| Campo | Contenido |
|---|---|
| `correo` | El correo que escribió la persona, de hasta 254 caracteres |
| `origen` | Siempre `khipu` |
| `empresa_web` | Vacío. Es una trampa: las personas no ven el campo y los robots suelen llenarlo |

## Qué debe hacer el servicio

- Responder con un código 2xx si guardó el correo. Con cualquier otro, o si tarda más de 12 segundos, la página muestra "No se pudo guardar tu correo" y deja intentar otra vez.
- Enviar la cabecera `Access-Control-Allow-Origin: https://kennethguerra3.github.io`. Sin ella, el navegador da el envío por fallido.
- Validar el correo otra vez. La revisión de la página se puede saltar.
- Si `empresa_web` llega con texto, responder 2xx y no guardar.
- Si el correo ya estaba, responder 2xx y no repetirlo.
- Limitar los envíos por dirección IP.
- Poder borrar un correo cuando la persona lo pida: la página lo promete.

Sin JavaScript, el navegador envía el mismo formulario y muestra la respuesta del servicio, así que conviene que sea una página breve en español.

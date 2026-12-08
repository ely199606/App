# Presentación 2.7

Archivos nuevos, sin cambios realizados al proyecto activo:

- `presentation27.css`: justificar párrafos y listas de lectura; controles y títulos conservan alineación funcional. Final de cabecera con semitono vectorial propio, sin copiar la imagen con marca de agua. El vector es una superposición blanca con huecos, de modo que el rojo visible sigue siendo la animación existente.
- `header27-vector.svg`: original editable del motivo ya incluido como data URI en CSS.
- `video27.js`: `AppSchoolingVideo27.markup({videoId,title})`, `mount()`, `stopAll()`, `knownVideo(id)`.
- `check_presentation27.cjs`: prueba de navegador del frontend integrado. No se ejecutó localmente; está preparado para CI.

## Integración

Incorporar el CSS después de los estilos 2.6, y el script dentro del body antes de la primera apertura del lector. El módulo observa cambios de contenido y también escucha `appschooling:access-ready`; `mount()` puede llamarse explícitamente desde el montaje de Academia y es idempotente.

Solo admite los dos IDs originales `cjkmDOE5pm8` y `fb506ebswb8`. El reproductor no hace solicitudes externas antes de que se pulse el botón.

En Android el botón llama a `AppSchoolingNative.openSchoolVideo(videoId)`. Ese método debe abrir un WebView/diálogo separado **sin addJavascriptInterface**. El WebView principal debe seguir bloqueando contenido de red. No permitir un iframe de YouTube en el WebView principal, porque JavaScriptInterface se inyecta en todos los frames.

En una página web normal sin puente nativo, el botón crea un iframe de `www.youtube-nocookie.com`. No se afirma ausencia de seguimiento ni se realiza conexión previa. El reproductor conserva controles del usuario y hay acceso alternativo a YouTube.

## Contenido original

El `aside.academy21-video` existente, que está fuera del cuerpo original del boletín, se sustituye por la tarjeta audiovisual. La sección original «Recursos complementarios» se conserva con `hidden`; texto y archivos de imágenes permanecen intactos. El resto del boletín no se oculta ni se modifica. La descripción visible del recurso conserva la introducción original anterior a las instrucciones de enlace/QR, incluido «De Educar Portal» en el boletín 014.

El ID original `academy21-section-N` se asigna a la tarjeta visible para conservar la navegación desde el índice. La sección archivada pasa a `academy21-original-<id>-resources`; mantiene la clase original, de modo que las verificaciones de texto fuente pueden seguir comprobando los párrafos conservados. Las pruebas de imágenes deben recorrer únicamente las imágenes visibles, puesto que se retira de la presentación el QR a petición de la usuaria.

## Verificación pendiente

JS validado con `node --check`; SVG XML validado. Hace falta ejecutar la prueba de navegador con la integración real, revisar capturas en móvil y comprobar el reproductor nativo en dispositivo. La prueba usa respuestas ficticias de YouTube y no comprueba reproducción real.

La fuente activa del contenido de la app 2.6 es Arial/Helvetica definida por `style23.css`. Atkinson sigue incluido como recurso, pero no es la familia activa de esos párrafos. El panel debe usar la familia elegida explícitamente para que ambos coincidan.
